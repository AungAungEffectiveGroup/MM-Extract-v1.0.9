import { BROWSER_COMPATIBLE_HEADERS, decodeEntities, fetchHtml } from "./mm-pipeline";

export const SUPPORTED_EXTENSIONS = [
  "pdf", "zip", "rar", "7z", "epub", "pptx", "docx", "xlsx",
  // CAD/BIM (Phase 1): CAD blocks, Revit families/models, IFC exchange files.
  "dwg", "dxf", "rfa", "rvt", "ifc",
] as const;
export type SupportedExtension = (typeof SUPPORTED_EXTENSIONS)[number];
/** A candidate whose real type is not known yet; never guess it (e.g. as PDF). */
export type CandidateExtension = SupportedExtension | "unknown";

export type V2CrawlPolicy = {
  maxPages?: number;
  requestDelayMs?: number;
  maxRequestsPerHost?: number;
  respectRobots?: boolean;
  /**
   * Exact hostnames (no wildcards) whose *file* links may be kept even when
   * they are cross-origin to the crawled page. Page crawling itself always
   * stays same-origin; this only stops real download links served from a
   * verified sister/CDN host being discarded.
   */
  allowedFileHosts?: string[];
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
  extension: CandidateExtension;
  /** Original filename from Content-Disposition, when inspection found one. */
  fileName?: string;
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
  // Verified 2027-01-02 on live Tier 1 pages: Draftsperson's sister sites
  // serve their own DWG blocks / RFA families (same-origin download links,
  // application/octet-stream + Content-Disposition filename). Allowlisting
  // these two exact hosts lets a crawl starting on one keep file links to
  // the other. ARCAT is deliberately NOT listed: its pages were
  // Cloudflare-blocked to direct fetching and its downloads sit under a
  // licence agreement, so no ARCAT file host has been verified yet.
  allowedFileHosts: ["blocks.draftsperson.net", "families.draftsperson.net"],
};

const EXTENSION_RE = /\.([a-z0-9]{2,8})(?:$|[?#])/i;
const FILE_HINT_RE = /(?:download|export|attachment|document|file|resource|print|pdf|ebook|presentation|spreadsheet|cad|bim|blocks?|famil(?:y|ies)|revit|dwg|dxf|rfa|rvt|ifc|wpdmdl)/i;
const HTML_LIKE_RE = /(?:text\/html|application\/xhtml\+xml)/i;

const normalize = (value: string) => {
  const url = new URL(value);
  url.hash = "";
  return url.href.replace(/\/$/, "") || url.origin;
};

/**
 * Extension from a URL/filename first, then from content-type.
 * Note: DWG/RFA downloads are very often served as application/octet-stream
 * (verified on Draftsperson, 2027-01-02), so for those the filename from
 * Content-Disposition is the reliable signal — pass it as `urlOrFileName`.
 */
export const extensionFrom = (urlOrFileName: string, contentType = ""): SupportedExtension | undefined => {
  const match = urlOrFileName.match(EXTENSION_RE);
  const ext = match?.[1]?.toLowerCase();
  if (ext && (SUPPORTED_EXTENSIONS as readonly string[]).includes(ext)) return ext as SupportedExtension;
  const type = contentType.toLowerCase();
  if (type.includes("pdf")) return "pdf";
  if (type.includes("7z") || type.includes("x-7z-compressed")) return "7z";
  if (type.includes("zip")) return "zip";
  if (type.includes("rar")) return "rar";
  if (type.includes("epub")) return "epub";
  if (type.includes("presentation") || type.includes("powerpoint")) return "pptx";
  if (type.includes("wordprocessing") || type.includes("msword")) return "docx";
  if (type.includes("spreadsheet") || type.includes("excel")) return "xlsx";
  if (type.includes("dwg") || type.includes("acad") || type.includes("autocad")) return "dwg";
  if (type.includes("dxf")) return "dxf";
  if (type.includes("ifc") || type.includes("step")) return "ifc";
  // No reliable content-type exists for .rfa/.rvt; filename must decide.
  return undefined;
};

const titleFromHtml = (html: string) => {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? decodeEntities(match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()).slice(0, 240) : undefined;
};

const canVisit = (url: URL, origin: string) => url.origin === origin && (url.protocol === "http:" || url.protocol === "https:");

/**
 * May this link be kept as a downloadable-file candidate? Same-origin always;
 * cross-origin only for an exact allowlisted hostname. This never widens
 * page crawling, which stays same-origin via canVisit().
 */
export const isAllowedFileUrl = (url: URL, origin: string, allowedFileHosts: string[] = []): boolean => {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.origin === origin) return true;
  const host = url.hostname.toLowerCase();
  return allowedFileHosts.some((allowed) => allowed.toLowerCase() === host);
};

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

/**
 * Robots matching (Phase 1.2): rules may contain "*" wildcards and a query
 * part, e.g. Draftsperson's "Disallow: /\*?wpdmdl=" (signed download links
 * must not be crawled). Match such rules against pathname+search; plain
 * path rules keep the old prefix behaviour. A trailing "$" anchors the end.
 */
export const robotsRuleMatches = (url: URL, rule: string): boolean => {
  if (!rule) return false;
  if (rule === "/") return true;
  const target = rule.includes("?") || rule.includes("*") ? `${url.pathname}${url.search}` : url.pathname;
  if (!rule.includes("*") && !rule.endsWith("$")) return target.startsWith(rule);
  const anchored = rule.endsWith("$");
  const pattern = (anchored ? rule.slice(0, -1) : rule)
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(target);
};

export const robotsAllows = (url: URL, disallow: string[]): boolean =>
  !disallow.some((rule) => robotsRuleMatches(url, rule));

/**
 * Is this extension-less link probably a scripted download (to be resolved
 * by inspection), rather than an ordinary page? Deliberately narrower than
 * FILE_HINT_RE: the hostname must not count (families./blocks. hosts would
 * hint every link), and neither may page paths like /download/<slug>/ or
 * /download-category/... — Draftsperson detail pages live there, while the
 * real download is the same path plus a signed ?wpdmdl= query.
 */
export const isScriptedDownloadLink = (target: URL, label: string): boolean => {
  for (const key of target.searchParams.keys()) {
    if (/^(wpdmdl|download|file|attachment|export)$/i.test(key)) return true;
  }
  const segments = target.pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  if (/^(download|export|attachment)$/i.test(last)) return true;
  if (/\b(download|export|attachment)\b/i.test(label) && !/\/download-category\//i.test(target.pathname)) return true;
  return false;
};

/**
 * Dedupe key for a file candidate. Signed download links for the same file
 * differ only in volatile params (Draftsperson: ?wpdmdl=<id>&ind=<n>&e=..&h=..),
 * so key those by host+path+wpdmdl id; everything else by normalized URL.
 */
export const candidateKey = (value: string): string => {
  try {
    const url = new URL(value);
    const wpdmdl = url.searchParams.get("wpdmdl");
    if (wpdmdl) return `${url.origin}${url.pathname}?wpdmdl=${wpdmdl}`;
  } catch { /* fall through */ }
  return normalize(value);
};

/**
 * May this link be queued as a crawl *page*? Never for direct file links or
 * scripted downloads (?wpdmdl= etc.): those are file candidates, and
 * queueing them made one detail page expand into a whole-site crawl
 * (88 pages / 751 URLs, 2027-01-02) while robots-disallowed download URLs
 * were fetched as pages. Ordinary detail/category pages still queue.
 */
export const shouldEnqueueAsPage = (target: URL, label = ""): boolean =>
  !extensionFrom(target.href) && !isScriptedDownloadLink(target, label);

/**
 * Phase 1.3 fast path: a download *detail* page on an allowlisted host
 * (Draftsperson /download/<slug>/). Such a page links to home, categories
 * and dozens of other detail pages, so crawling its page links walks the
 * whole site (93 pages, 2027-01-02) before the one file on it is inspected.
 * Detail pages are crawled as a single page: collect their file candidates
 * and finish. Category pages (/download-category/...) and ordinary
 * documentation sites do not match and crawl normally.
 */
export const isDetailPageUrl = (
  target: URL,
  allowedFileHosts: string[] = DEFAULT_POLICY.allowedFileHosts,
): boolean => {
  if (target.protocol !== "http:" && target.protocol !== "https:") return false;
  if (target.searchParams.has("wpdmdl")) return false; // the download itself
  const host = target.hostname.toLowerCase();
  if (!allowedFileHosts.some((allowed) => allowed.toLowerCase() === host)) return false;
  return /^\/download\/[^/]+\/?$/i.test(target.pathname);
};

/** Page cap for a crawl: 1 for a detail page, the policy cap otherwise. */
export const effectiveMaxPages = (start: URL, policy: Required<V2CrawlPolicy>): number =>
  isDetailPageUrl(start, policy.allowedFileHosts) ? 1 : policy.maxPages;

/** Parse a filename from Content-Disposition (RFC 5987 filename*= preferred). */
export const parseContentDispositionFileName = (header: string | null | undefined): string | undefined => {
  if (!header) return undefined;
  const extended = header.match(/filename\*\s*=\s*(?:[^']*)'[^']*'([^;]+)/i);
  const plain = header.match(/filename\s*=\s*(?:"([^"]*)"|([^;]*))/i);
  let raw = extended?.[1] ?? plain?.[1] ?? plain?.[2];
  if (!raw) return undefined;
  raw = raw.trim().replace(/^"+|"+$/g, "");
  try { raw = decodeURIComponent(raw); } catch { /* keep the raw value */ }
  const bare = raw.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  return bare ? bare.slice(0, 200) : undefined;
};

export type ClientInspection = {
  finalUrl: string;
  status: number;
  contentType: string;
  fileName?: string;
  extension?: SupportedExtension;
};

/** Resolve an inspection result into a candidate; never drop it (Phase 1.2). */
export const resolveInspectedCandidate = (
  file: SupportedFileCandidate,
  meta: ClientInspection | null,
): SupportedFileCandidate => {
  if (!meta) return { ...file, extension: file.extension === "unknown" ? "unknown" : file.extension };
  const ext = meta.extension
    ?? (meta.fileName ? extensionFrom(meta.fileName) : undefined)
    ?? extensionFrom(meta.finalUrl, meta.contentType);
  return {
    ...file,
    extension: ext ?? "unknown",
    fileName: meta.fileName ?? file.fileName,
    finalUrl: meta.finalUrl,
    statusCode: meta.status,
    contentType: meta.contentType || file.contentType,
  };
};

/**
 * Client-side inspection fallback (Phase 1.2): the deployed server may run
 * older code without fileName/extensionHint, which dropped every
 * application/octet-stream CAD/BIM candidate. Ask the file host directly:
 * HEAD first, then a 1-byte Range GET. Only headers are read; the signed
 * link is the one the user is about to download, never bulk-fetched.
 */
export async function inspectCandidateClientSide(
  url: string,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 15000,
): Promise<ClientInspection | null> {
  const attempts: Array<Record<string, string>> = [{}, { Range: "bytes=0-0" }];
  for (let i = 0; i < attempts.length; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method: i === 0 ? "HEAD" : "GET",
        headers: { Accept: "*/*", ...BROWSER_COMPATIBLE_HEADERS, ...attempts[i] },
        signal: controller.signal,
      });
      const contentType = response.headers.get("content-type") || "";
      const fileName = parseContentDispositionFileName(response.headers.get("content-disposition"));
      const finalUrl = response.url || url;
      if (response.ok || response.status === 206 || fileName) {
        return {
          finalUrl,
          status: response.status,
          contentType,
          ...(fileName ? { fileName } : {}),
          ...((fileName ? extensionFrom(fileName) : undefined) ?? extensionFrom(finalUrl, contentType)
            ? { extension: (fileName ? extensionFrom(fileName) : undefined) ?? extensionFrom(finalUrl, contentType) }
            : {}),
        };
      }
      // HEAD refused (405/501 etc.): fall through to the Range GET.
    } catch {
      // Network error: try the Range GET, then give up (caller keeps unknown).
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

export const extractResourceUrls = (html: string, pageUrl: string): Array<{ url: string; label: string; source: SupportedFileCandidate["source"] }> => {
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
      const source = ext ? "link" : isScriptedDownloadLink(target, label) ? "scripted-output" : "link";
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

/**
 * Pure discovery step for one page: turn its links into file candidates.
 * Direct supported-extension links keep their extension; hinted download
 * links with no extension (e.g. Draftsperson's signed ?wpdmdl= links, whose
 * real .dwg/.rfa name only appears in Content-Disposition) stay "unknown"
 * until server inspection resolves them — they are never guessed.
 */
export function fileCandidatesFromHtml(
  html: string,
  pageUrl: string,
  origin: string,
  allowedFileHosts: string[] = [],
): SupportedFileCandidate[] {
  const candidates: SupportedFileCandidate[] = [];
  const seen = new Set<string>();
  const push = (candidate: SupportedFileCandidate) => {
    const key = candidateKey(candidate.url);
    if (seen.has(key)) return;
    seen.add(key);
    candidates.push(candidate);
  };
  for (const resource of extractResourceUrls(html, pageUrl)) {
    let target: URL;
    try { target = new URL(resource.url); } catch { continue; }
    if (!isAllowedFileUrl(target, origin, allowedFileHosts)) continue;
    const ext = extensionFrom(resource.url);
    if (ext) {
      push({ url: resource.url, extension: ext, title: resource.label || undefined, discoveredFrom: pageUrl, source: resource.source });
    } else if (resource.source === "scripted-output") {
      push({ url: resource.url, extension: "unknown", title: resource.label || undefined, discoveredFrom: pageUrl, source: "scripted-output" });
    }
  }
  for (const link of extractHtmlLinks(html, pageUrl)) {
    let target: URL;
    try { target = new URL(link); } catch { continue; }
    if (!isAllowedFileUrl(target, origin, allowedFileHosts)) continue;
    const ext = extensionFrom(link);
    if (ext) push({ url: link, extension: ext, discoveredFrom: pageUrl, source: "link" });
  }
  return candidates;
}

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
  // Phase 1.3: detail pages crawl as one page only (see isDetailPageUrl).
  const singlePage = isDetailPageUrl(startObject, policy.allowedFileHosts);
  const maxPages = effectiveMaxPages(startObject, policy);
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
    const key = candidateKey(candidate.finalUrl || candidate.url);
    if (!fileMap.has(key)) fileMap.set(key, candidate);
  };

  if (singlePage) onProgress?.("Detail page mode · ဒီ page တစ်ခုတည်းကိုပဲ စစ်ပါမယ် (single page, no site crawl)");
  while (!shouldStop?.() && queue.length > 0 && visited.size < maxPages && requestCount < policy.maxRequestsPerHost) {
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
    onProgress?.(singlePage
      ? `Detail page · ${currentUrl.pathname} · file candidates ရှာနေပါသည်`
      : `Crawl ${visited.size}/${maxPages} · queue ${queue.length} · ${currentUrl.pathname}`);
    try {
      const html = await fetchHtml(current, 20000, 5);
      const title = titleFromHtml(html);
      const htmlLinks = extractHtmlLinks(html, current);
      crawledPages.push({ url: current, status: "visited", contentType: "text/html", title, discoveredFrom: undefined });
      allDiscovered.add(current);
      // File candidates: same-origin, plus exact allowlisted file hosts.
      // "unknown" candidates are preserved for the inspect phase, where the
      // server resolves content-type / Content-Disposition / redirects.
      for (const candidate of fileCandidatesFromHtml(html, current, origin, policy.allowedFileHosts)) {
        enqueueFile(candidate);
        allDiscovered.add(candidate.url);
      }
      // Page crawling stays strictly same-origin. Detail-page mode queues
      // no page links at all: this page's candidates are the whole job.
      for (const link of singlePage ? [] : htmlLinks) {
        const target = new URL(link);
        if (!canVisit(target, origin)) continue;
        // File links and scripted downloads (?wpdmdl=) are candidates
        // above, never crawl pages (Phase 1.2).
        if (!shouldEnqueueAsPage(target)) continue;
        if (FILE_HINT_RE.test(`${target.pathname}${target.search}`)) allDiscovered.add(link);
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

const extensionLabel = (file: SupportedFileCandidate) => file.extension === "unknown" ? "unknown (pending inspect)" : `.${file.extension}`;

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
    ...result.files.map((file) => `| ${extensionLabel(file)} | ${mdEscape(file.finalUrl || file.url)} | ${mdEscape(file.discoveredFrom ?? "")} | ${file.source} |`),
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
    ...result.files.map((file, index) => `${index + 1}. [${extensionLabel(file)}](${file.finalUrl || file.url})`),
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
    `- Allowlisted cross-origin file hosts: ${result.policy.allowedFileHosts.join(", ") || "none"}`,
    "- No stealth evasion, credential bypass, brute force, or parallel flood requests were used.",
    "",
    "## Exported files",
    "",
    ...exported.map((file) => `- [${extensionLabel(file)}](${file.finalUrl || file.url})${file.fileName ? ` — ${file.fileName}` : ""}`),
    ...(failures.length ? ["", "## Export failures", "", ...failures.map((failure) => `- ${failure}`)] : []),
  ].join("\n");
}
