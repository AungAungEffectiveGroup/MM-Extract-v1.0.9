/**
 * MM Extract demo pipeline.
 *
 * Crawls a documentation site through the deployed tRPC `crawl.fetchPage` route,
 * converts each page to Markdown, translates selected pages through the
 * `translation.translate` style route, and writes a manifest plus one Markdown
 * file per page into a ZIP archive.
 *
 * Usage:
 *   npx tsx scripts/mm-demo.ts --start <url> --out <dir> --zip <file> [options]
 *
 * Options:
 *   --max-pages <n>       Safety limit for the same-origin queue (default 120)
 *   --translate <list>    Comma-separated URL substrings to translate
 *   --translate-main      Also translate the starting page
 *   --api <url>           API base (default http://localhost:3000)
 *   --label <text>        Human label for the manifest
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import JSZip from "jszip";
import {
  canonicalUrlFor,
  extractLinks,
  fileNameFor,
  htmlToMarkdown,
} from "../lib/mm-pipeline";

type Page = {
  url: string;
  title: string;
  markdown: string;
  links: Array<{ url: string; title: string }>;
};

type Failure = { url: string; error: string };

type Args = {
  start: string;
  out: string;
  zip: string;
  maxPages: number;
  translate: string[];
  translateMain: boolean;
  api: string;
  label: string;
};

const parseArgs = (): Args => {
  const values = new Map<string, string>();
  const flags = new Set<string>();
  for (let i = 2; i < process.argv.length; i++) {
    const token = process.argv[i];
    if (token.startsWith("--")) {
      const next = process.argv[i + 1];
      if (next && !next.startsWith("--")) {
        values.set(token.slice(2), next);
        i++;
      } else {
        flags.add(token.slice(2));
      }
    }
  }
  const start = values.get("start");
  if (!start) throw new Error("--start is required");
  const slug = new URL(start).hostname.replace(/^www\./, "").replace(/[^a-z0-9]+/gi, "-");
  return {
    start,
    out: values.get("out") ?? path.join("demo", slug),
    zip: values.get("zip") ?? path.join("demo", `MM-Extract-${slug}.zip`),
    maxPages: Number(values.get("max-pages") ?? 120),
    translate: (values.get("translate") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    translateMain: flags.has("translate-main"),
    api: values.get("api") ?? "http://localhost:3000",
    label: values.get("label") ?? slug,
  };
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const normalizeUrl = (value: string) => {
  const url = new URL(value);
  url.hash = "";
  return url.href.replace(/\/$/, "") || url.origin;
};

const decode = (value: string) =>
  value.replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"');

async function postJson(url: string, body: unknown, timeoutMs = 120_000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Non-JSON response (HTTP ${response.status}): ${text.slice(0, 160)}`);
    }
    if (!response.ok || data.error) {
      throw new Error(data?.error?.json?.message ?? `HTTP ${response.status}`);
    }
    return data.result.data.json;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPage(api: string, url: string): Promise<{ html: string; contentType: string; status: number; finalUrl: string }> {
  return postJson(`${api}/api/trpc/crawl.fetchPage`, { json: { url } });
}

async function translateSection(api: string, text: string): Promise<string> {
  const result = await postJson(
    `${api}/api/trpc/translation.translate`,
    { json: { text } },
    180_000,
  );
  return String(result.text ?? "");
}

const headingLines = (text: string) => text.split("\n").filter((line) => /^#{1,4}\s/.test(line));
const headingCount = (text: string) => headingLines(text).length;

/** Split Markdown at heading boundaries so headings cannot be merged into paragraphs. */
function splitSections(markdown: string): string[] {
  const sections: string[] = [];
  let current: string[] = [];
  const push = () => {
    const text = current.join("\n").trim();
    if (text) sections.push(text);
    current = [];
  };
  for (const line of markdown.split("\n")) {
    if (/^#{1,4}\s/.test(line) && current.join("\n").trim()) push();
    current.push(line);
  }
  push();
  return sections;
}

/** Group small sections together; split oversized sections at paragraph boundaries. */
function groupSections(sections: string[], target = 3_000, max = 6_000): string[] {
  const groups: string[] = [];
  let current: string[] = [];
  let length = 0;
  const push = () => {
    const text = current.join("\n\n").trim();
    if (text) groups.push(text);
    current = [];
    length = 0;
  };

  for (const section of sections) {
    if (section.length > max) {
      push();
      const paragraphs = section.split(/\n{2,}/);
      let part: string[] = [];
      let partLength = 0;
      const pushPart = () => {
        const text = part.join("\n\n").trim();
        if (text) groups.push(text);
        part = [];
        partLength = 0;
      };
      for (const paragraph of paragraphs) {
        if (partLength + paragraph.length > target && part.length) pushPart();
        part.push(paragraph);
        partLength += paragraph.length + 2;
      }
      pushPart();
      continue;
    }
    if (length + section.length > target && current.length) push();
    current.push(section);
    length += section.length + 2;
  }
  push();
  return groups;
}

async function translateMarkdown(api: string, markdown: string, label: string): Promise<{ text: string; warnings: string[] }> {
  const groups = groupSections(splitSections(markdown));
  const parts: string[] = [];
  const warnings: string[] = [];
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    let translated = "";
    let lastError: Error | null = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const input =
          attempt === 1
            ? group
            : `Keep every Markdown heading on its own line with its original # markers. Translate only the heading text. Return only the translated Markdown.\n\n${group}`;
        translated = await translateSection(api, input);
        const expected = headingCount(group);
        const actual = headingCount(translated);
        if (actual >= expected) break;
        lastError = new Error(`heading count ${actual} < ${expected}`);
        console.warn(`  ! ${label} section ${i + 1}: ${lastError.message}; retrying`);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        console.warn(`  ! ${label} section ${i + 1}: ${lastError.message}; retrying`);
      }
      await sleep(800 * attempt);
    }
    if (!translated.trim()) {
      throw lastError ?? new Error(`Translation failed for ${label} section ${i + 1}`);
    }
    if (headingCount(translated) < headingCount(group)) {
      warnings.push(`section ${i + 1}: heading markers differ`);
    }
    parts.push(translated.trim());
    console.log(`  translated ${label} section ${i + 1}/${groups.length}`);
  }
  return { text: parts.join("\n\n"), warnings };
}

function composePage(page: Page, translated: string): string {
  const header = `> Source: ${page.url}\n\n# ${page.title}\n`;
  if (!translated) return `${header}\n${page.markdown}\n`;
  return `${header}\n${translated}\n\n---\n\n## Original (English)\n\n${page.markdown}\n`;
}

function manifestFor(
  args: Args,
  pages: Page[],
  failures: Failure[],
  translatedUrls: Set<string>,
  skipped: number,
  warnings: string[],
): string {
  const rows = pages.map((page, index) => {
    const file = fileNameFor(page.url, index + 1);
    const translated = translatedUrls.has(page.url) ? "yes" : "—";
    return `| ${index + 1} | [${file}](./${file}) | ${page.title.replace(/\|/g, "\\|")} | ${page.url} | ${translated} |`;
  });
  const failedRows = failures.length
    ? failures.map((failure) => `- ${failure.url} — ${failure.error}`).join("\n")
    : "- None";
  const warningRows = warnings.length ? warnings.map((warning) => `- ${warning}`).join("\n") : "- None";
  return `# MM Extract — ${args.label} Archive

| Field | Value |
| --- | --- |
| Source | ${args.start} |
| Crawl date | ${new Date().toISOString()} |
| Pages completed | ${pages.length} |
| Pages translated | ${translatedUrls.size} |
| Failed pages | ${failures.length} |
| Pages skipped by safety limit | ${skipped} |
| Translation model | ${process.env.MM_TRANSLATION_MODEL ?? "gpt-6.1-sol"} |
| API | ${args.api} |

## Files

| # | File | Title | URL | Translated |
| --- | --- | --- | --- | --- |
${rows.join("\n")}

## Failed pages

${failedRows}

## Translation warnings

${warningRows}
`;
}

async function main() {
  const args = parseArgs();
  const start = normalizeUrl(args.start);
  const origin = new URL(start).origin;
  const firstSegment = new URL(start).pathname.split("/").filter(Boolean)[0];
  const pathPrefix = firstSegment ? `/${firstSegment}/` : "/";
  const queue: string[] = [start];
  const queued = new Set(queue);
  const visited = new Set<string>();
  const pages: Page[] = [];
  const failures: Failure[] = [];

  console.log(`Crawling ${start} (scope ${pathPrefix}, max ${args.maxPages})`);
  while (queue.length > 0 && pages.length + failures.length < args.maxPages) {
    const batch = queue.splice(0, 3);
    batch.forEach((url) => visited.add(url));
    const results = await Promise.all(
      batch.map(async (url) => {
        try {
          const page = await fetchPage(args.api, url);
          const parsed = htmlToMarkdown(page.html, page.finalUrl || url);
          if (parsed.markdown.length < 20) throw new Error("no readable text");
          return {
            page: {
              url,
              title: decode(parsed.title || url),
              markdown: parsed.markdown,
              links: extractLinks(page.html, url, pathPrefix),
            } satisfies Page,
          };
        } catch (error) {
          return { failure: { url, error: error instanceof Error ? error.message : String(error) } };
        }
      }),
    );
    for (const result of results) {
      if ("page" in result && result.page) {
        pages.push(result.page);
        for (const link of result.page.links) {
          const normalized = normalizeUrl(link.url);
          if (!visited.has(normalized) && !queued.has(normalized) && new URL(normalized).origin === origin) {
            queued.add(normalized);
            queue.push(normalized);
          }
        }
      } else if ("failure" in result && result.failure) {
        failures.push(result.failure);
      }
    }
    console.log(`  ${pages.length} pages · ${queue.length} queued · ${failures.length} failed`);
    await sleep(250);
  }
  const skipped = queue.length;

  const translatedUrls = new Set<string>();
  const warnings: string[] = [];
  const translatedByUrl = new Map<string, string>();
  for (const page of pages) {
    const isMain = canonicalUrlFor(page.url) === canonicalUrlFor(start);
    const selected = (isMain && args.translateMain) || args.translate.some((part) => page.url.includes(part));
    if (!selected) continue;
    console.log(`Translating ${page.title} (${page.url})`);
    try {
      const result = await translateMarkdown(args.api, page.markdown, page.title);
      translatedByUrl.set(page.url, result.text);
      translatedUrls.add(page.url);
      warnings.push(...result.warnings.map((warning) => `${page.url}: ${warning}`));
    } catch (error) {
      warnings.push(`${page.url}: translation failed — ${error instanceof Error ? error.message : String(error)}`);
      console.error(`  ! ${page.title}: translation failed`);
    }
  }

  await mkdir(args.out, { recursive: true });
  const entries: Array<{ name: string; content: string }> = [];
  pages.forEach((page, index) => {
    const file = fileNameFor(page.url, index + 1);
    const content = composePage(page, translatedByUrl.get(page.url) ?? "");
    entries.push({ name: file, content });
  });
  const manifest = manifestFor(args, pages, failures, translatedUrls, skipped, warnings);
  entries.unshift({ name: "000-manifest.md", content: manifest });

  for (const entry of entries) {
    await writeFile(path.join(args.out, entry.name), entry.content, "utf8");
  }
  const zip = new JSZip();
  for (const entry of entries) zip.file(entry.name, entry.content);
  const buffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
  await mkdir(path.dirname(args.zip), { recursive: true });
  await writeFile(args.zip, buffer);

  console.log(`\nDone: ${pages.length} pages, ${failures.length} failed, ${translatedUrls.size} translated, ${skipped} skipped`);
  console.log(`Archive: ${args.zip}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
