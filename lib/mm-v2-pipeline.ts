import { decodeEntities, fetchHtml } from "./mm-pipeline";

export const SUPPORTED_EXTENSIONS = ["pdf", "zip", "rar", "epub", "pptx", "docx", "xlsx"] as const;
export type SupportedExtension = (typeof SUPPORTED_EXTENSIONS)[number];

export type V2CrawlPolicy = {
  maxPages?: number;
  requestDelayMs?: number;
  maxRequestsPerHost?: number;
  respectRobots?: boolean;
};

export type CrawlHistoryEntry = {
  url: string;
  finalUrl?: string;
  status: "visited" | "redirect" | "blocked" | "failed";
  statusCode?: number;
  contentType?: string;
  title?: string;
  discoveredFrom?: string;
  redirectChain?: string[];
  note?: string;
};

export type SupportedFileCandidate = {
  url: string;
  finalUrl?: string;
  extension: SupportedExtension;
  contentType?: string;
  statusCode?: number;
  title?: string;
  discoveredFrom?: string;
  redirectChain?: string[];
  source: "link" | "scripted-output" | "redirect" | "content-type";
};

export type V2CrawlResult = {
  startUrl: string;
  origin: string;
  crawledPages: CrawlHistoryEntry[];
  files: SupportedFileCandidate[];
  failures: CrawlHistoryEntry[];
  blockedByRobots: string[];
  discoveredUrls: string[];
  sitemapUrls: string[];
  policy: Required<V2CrawlPolicy>;
};

const DEFAULT_POLICY: Required<V2CrawlPolicy> = {
  maxPages: 500,
  requestDelayMs: 900,
  maxRequestsPerHost: 650,
  respectRobots: true,
};

const EXTENSION_RE = /\.([a-z0-9]{2,8})(?:$|[?#])/i;
const FILE_HINT_RE = /(?:download|export|attachment|document|file|resource|print|pdf|ebook|presentation|spreadsheet)/i;
const HTML_LIKE_RE = /(?:text\/html|application\/xhtml\+xml)/i;

const normalize = (value: string) => {
  const url = new URL(value);
  url.hash = "";
  return url.href.replace(/\/$/, "") || url.origin;
};

const extensionFrom = (url: string, contentType = ""): SupportedExtension | undefined => {
  const match = url.match(EXTENSION_RE);
  const ext = match?.[1]?.toLowerCase();
  if (ext && (SUPPORTED_EXTENSIONS as readonly string[]).includes(ext)) return ext as SupportedExtension;
  const type = contentType.toLowerCase();
  if (type.includes("pdf")) return "pdf";
  if (type.includes("zip")) return "zip";
  if (type.includes("rar")) return "rar";
  if (type.includes("epub")) return "epub";
  if (type.includes("presentation") || type.includes("powerpoint")) return "pptx";
  if (type.includes("wordprocessing") || type.includes("msword")) return "docx";
  if (type.includes("spreadsheet") || type.includes("excel")) return "xlsx";
  return undefined;
};

const titleFromHtml = (html: string) => {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? decodeEntities(match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 240) : undefined;
};

const canVisit = (url: URL, origin: string) => url.origin === origin && (url.protocol === "http:" || url.protocol === "https:");

const parseRobots = (text: string) => {
  const disallow: string[] = [];
  let applies = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    if (!line) continue;
    const [key, rawValue] = line.split(":", 2).map((part) => part.trim());
    if (key.toLowerCase() === "user-agent") applies = rawValue === "*" || /mm[-_ ]?extract/i.test(rawValue);
    if (applies && key.toLowerCase() === "disallow" && rawValue) disallow.push(rawValue);
  }
  return disallow;
};

const robotsAllows = (url: URL, disallow: string[]) => !disallow.some((rule) => rule === "/" || (rule && url.pathname.startsWith(rule)));

const extractResourceUrls = (html: string, pageUrl: string): Array<{ url: string; label: string; source: SupportedFileCandidate["source"] }> => {
  const out: Array<{ url: string; label: string; source: SupportedFileCandidate["source"] }> = [];
  const seen = new Set<string>();
  const patterns = [
    /<(?:a|link|iframe|embed|object|source)[^>]+(?:href|src|data|data-url|download-url)\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi,
    /(?:href|src|data-url|download-url)\s*[:=]\s*["']([^"']+)["']/gi,
  ];
  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) {
      const raw = decodeEntities(match[1]).trim();
      if (!raw || /^(data:|blob:|javascript:|mailto:|tel:)/i.test(raw)) continue;
      let target: URL;
      try { target = new URL(raw, pageUrl); } catch { continue; }
      if (target.protocol !== "http:" && target.protocol !== "https:") continue;
      target.hash = "";
      const normalized = target.href;
      if (seen.has(normalized)) continue;
      seen.add(normalized);
      const ext = extensionFrom(normalized);
      const label = decodeEntities((match[2] ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 240);
      const source = ext ? "link" : FILE_HINT_RE.test(`${normalized} ${label}`) ? "scripted-output" : "link";
      out.push({ url: normalized, label, source });
    }
  }
  return out;
};

const extractHtmlLinks = (html: string, pageUrl: string): string[] => {
  const links = new Set<string>();
  for (const match of html.matchAll(/<a\s[^>]*href\s*=\s*["']([^"'#]+)(?:#[^"']*)?["'][^>]*>/gi)) {
    try {
      const target = new URL(decodeEntities(match[1].trim()), pageUrl);
      target.hash = "";
      if (target.protocol === "http:" || target.protocol === "https:") links.add(target.href);
    } catch { /* ignore malformed links */ }
  }
  return [...links];
};

export async function crawlForSupportedFiles(
  startUrl: string,
  onProgress?: (message: string) => void,
  policyInput: V2CrawlPolicy = {},
  shouldStop?: () => boolean,
): Promise<V2CrawlResult> {
  const policy = { ...DEFAULT_POLICY, ...policyInput };
  const start = normalize(startUrl);
  const startObject = new URL(start);
  const origin = startObject.origin;
  const queue = [start];
  const queued = new Set(queue);
  const visited = new Set<string>();
  const crawledPages: CrawlHistoryEntry[] = [];
  const failures: CrawlHistoryEntry[] = [];
  const fileMap = new Map<string, SupportedFileCandidate>();
  const blockedByRobots: string[] = [];
  const allDiscovered = new Set<string>([start]);
  const sitemapUrls: string[] = [];
  let requestCount = 0;
  let robotsDisallow: string[] = [];

  if (policy.respectRobots) {
    try {
      const robotsUrl = `${origin}/robots.txt`;
      const robots = await fetchHtml(robotsUrl, 10000, 2);
      robotsDisallow = parseRobots(robots);
    } catch {
      onProgress?.("robots.txt မရရှိပါ — conservative crawl policy ဖြင့် ဆက်လုပ်နေပါသည်");
    }
  }

  const enqueueFile = (candidate: SupportedFileCandidate) => {
    const key = normalize(candidate.finalUrl || candidate.url);
    if (!fileMap.has(key)) fileMap.set(key, candidate);
  };

  while (!shouldStop?.() && queue.length > 0 && visited.size < policy.maxPages && requestCount < policy.maxRequestsPerHost) {
    const current = queue.shift()!;
    queued.delete(current);
    if (visited.has(current)) continue;
    const currentUrl = new URL(current);
    if (policy.respectRobots && !robotsAllows(currentUrl, robotsDisallow)) {
      blockedByRobots.push(current);
      continue;
    }
    visited.add(current);
    requestCount += 1;
    onProgress?.(`Crawl ${visited.size}/${policy.maxPages} · queue ${queue.length} · ${currentUrl.pathname}`);
    try {
      const html = await fetchHtml(current, 20000, 3);
      const title = titleFromHtml(html);
      const pageLinks = extractResourceUrls(html, current);
      const htmlLinks = extractHtmlLinks(html, current);
      crawledPages.push({ url: current, status: "visited", contentType: "text/html", title, discoveredFrom: undefined });
      allDiscovered.add(current);
      for (const resource of pageLinks) {
        let target: URL;
        try { target = new URL(resource.url); } catch { continue; }
        if (!canVisit(target, origin)) continue;
        const ext = extensionFrom(resource.url);
        if (ext) {
          enqueueFile({ url: resource.url, extension: ext, title: resource.label || undefined, discoveredFrom: current, source: resource.source });
          allDiscovered.add(resource.url);
        } else if (resource.source === "scripted-output") {
          // Preserve suspicious export/download links for the inspect phase; the server can resolve content-type and redirects.
          allDiscovered.add(resource.url);
          enqueueFile({ url: resource.url, extension: "pdf", title: resource.label || undefined, discoveredFrom: current, source: "scripted-output" });
        }
      }
      for (const link of htmlLinks) {
        const target = new URL(link);
        if (!canVisit(target, origin)) continue;
        const ext = extensionFrom(link);
        if (ext) {
          enqueueFile({ url: link, extension: ext, discoveredFrom: current, source: "link" });
          allDiscovered.add(link);
          continue;
        }
        if (FILE_HINT_RE.test(link)) allDiscovered.add(link);
        const normalized = normalize(link);
        if (!visited.has(normalized) && !queued.has(normalized) && robotsAllows(target, robotsDisallow)) {
          queued.add(normalized);
          queue.push(normalized);
          allDiscovered.add(normalized);
        }
      }
      const sitemapLink = html.match(/<link[^>]+(?:sitemap|rel\s*=\s*["'][^"']*sitemap)[^>]+href\s*=\s*["']([^"']+)["']/i)?.[1];
      if (sitemapLink) sitemapUrls.push(new URL(sitemapLink, current).href);
    } catch (error) {
      failures.push({ url: current, status: "failed", discoveredFrom: undefined, note: error instanceof Error ? error.message : String(error) });
    }
    if (!shouldStop?.() && queue.length > 0) await new Promise((resolve) => setTimeout(resolve, policy.requestDelayMs));
  }

  if (shouldStop?.()) {
    for (const pending of queue) failures.push({ url: pending, status: "blocked", note: "Crawl stopped by user" });
  } else if (queue.length > 0) {
    for (const pending of queue) failures.push({ url: pending, status: "blocked", note: "Crawl safety limit reached" });
  }
  return {
    startUrl: start,
    origin,
    crawledPages,
    files: [...fileMap.values()],
    failures,
    blockedByRobots,
    discoveredUrls: [...allDiscovered].sort(),
    sitemapUrls: [...new Set(sitemapUrls)].sort(),
    policy,
  };
}

const mdEscape = (value: string) => value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

export function buildV2Reports(result: V2CrawlResult, generatedAt = new Date().toISOString()) {
  const crawlHistory = [
    "# Crawl History",
    "",
    `- Started URL: ${result.startUrl}`,
    `- Generated: ${generatedAt}`,
    `- Same-origin: ${result.origin}`,
    `- Pages visited: ${result.crawledPages.length}`,
    `- Files discovered: ${result.files.length}`,
    `- Failed/blocked URLs: ${result.failures.length}`,
    `- robots.txt blocked: ${result.blockedByRobots.length}`,
    "",
    "## Requests",
    "",
    "| URL | Status | Type | Title | Note |",
    "|---|---|---|---|---|",
    ...result.crawledPages.map((entry) => `| ${mdEscape(entry.url)} | ${entry.status} | ${entry.contentType ?? ""} | ${mdEscape(entry.title ?? "")} | ${mdEscape(entry.note ?? "")} |`),
    ...result.failures.map((entry) => `| ${mdEscape(entry.url)} | ${entry.status} |  |  | ${mdEscape(entry.note ?? "")} |`),
  ].join("\n");

  const foundUrls = [
    "# Found URLs",
    "",
    `- Total same-domain URLs discovered: ${result.discoveredUrls.length}`,
    `- Supported file candidates: ${result.files.length}`,
    "",
    "## Supported files",
    "",
    "| Extension | URL | Discovered from | Source |",
    "|---|---|---|---|",
    ...result.files.map((file) => `| .${file.extension} | ${mdEscape(file.finalUrl || file.url)} | ${mdEscape(file.discoveredFrom ?? "")} | ${file.source} |`),
    "",
    "## Other discovered URLs",
    "",
    ...result.discoveredUrls.filter((url) => !result.files.some((file) => file.url === url)).map((url) => `- ${url}`),
  ].join("\n");

  const sitemap = [
    "# Sitemap",
    "",
    `- Origin: ${result.origin}`,
    `- Crawled pages: ${result.crawledPages.length}`,
    `- Sitemap references: ${result.sitemapUrls.length}`,
    "",
    "## Crawl pages",
    "",
    ...result.crawledPages.map((page, index) => `${index + 1}. [${page.title || page.url}](${page.url})`),
    "",
    "## Supported downloadable files",
    "",
    ...result.files.map((file, index) => `${index + 1}. [.${file.extension}](${file.finalUrl || file.url})`),
    ...(result.sitemapUrls.length ? ["", "## Sitemap references", "", ...result.sitemapUrls.map((url) => `- ${url}`)] : []),
  ].join("\n");

  return { crawlHistory, foundUrls, sitemap };
}

export function buildV2Report(result: V2CrawlResult, selected: SupportedFileCandidate[], exported: SupportedFileCandidate[], failures: string[] = [], generatedAt = new Date().toISOString()) {
  return [
    "# MM Extract v2 Report",
    "",
    `- Generated: ${generatedAt}`,
    `- Start URL: ${result.startUrl}`,
    `- Same-origin: ${result.origin}`,
    `- Pages visited: ${result.crawledPages.length}`,
    `- URLs discovered: ${result.discoveredUrls.length}`,
    `- Supported files found: ${result.files.length}`,
    `- Files selected: ${selected.length}`,
    `- Files exported: ${exported.length}`,
    `- Export failures: ${failures.length}`,
    `- robots.txt blocked: ${result.blockedByRobots.length}`,
    "",
    "## Supported extensions",
    "",
    `.${SUPPORTED_EXTENSIONS.join(", .")}`,
    "",
    "## Crawl safety policy",
    "",
    `- Max pages: ${result.policy.maxPages}`,
    `- Request delay: ${result.policy.requestDelayMs} ms minimum between requests`,
    `- Max host requests: ${result.policy.maxRequestsPerHost}`,
    `- robots.txt respected: ${result.policy.respectRobots ? "yes" : "no"}`,
    "- No stealth evasion, credential bypass, brute force, or parallel flood requests were used.",
    "",
    "## Exported files",
    "",
    ...exported.map((file) => `- [.${file.extension}](${file.finalUrl || file.url})`),
    ...(failures.length ? ["", "## Export failures", "", ...failures.map((failure) => `- ${failure}`)] : []),
  ].join("\n");
}
