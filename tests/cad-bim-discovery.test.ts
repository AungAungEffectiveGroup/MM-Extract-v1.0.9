import { describe, expect, it } from "vitest";
import {
  extensionFrom,
  fileCandidatesFromHtml,
  isAllowedFileUrl,
  SUPPORTED_EXTENSIONS,
} from "../lib/mm-v2-pipeline";
import { extensionHintFor, parseContentDispositionFileName } from "../server/routers";

// Phase 1 (CAD/BIM spike) discovery tests. Fixtures are small synthetic
// pages shaped like the live Tier 1 pages checked on 2027-01-02:
// Draftsperson detail pages link to a signed ?wpdmdl= download URL whose
// real .dwg/.rfa filename only appears in Content-Disposition, served as
// application/octet-stream.

const FAMILIES = "https://families.draftsperson.net";
const BLOCKS = "https://blocks.draftsperson.net";

describe("CAD/BIM extensions", () => {
  it("supports CAD/BIM types alongside the document types", () => {
    for (const ext of ["dwg", "dxf", "rfa", "rvt", "ifc", "pdf", "zip", "7z"]) {
      expect(SUPPORTED_EXTENSIONS).toContain(ext);
    }
  });

  it("resolves extension from filename even when content-type is octet-stream", () => {
    expect(extensionFrom("Furniture - Sofa - v2011.rfa", "application/octet-stream")).toBe("rfa");
    expect(extensionFrom("1seater_lounge.dwg", "application/octet-stream")).toBe("dwg");
    expect(extensionFrom("https://example.com/files/door.rvt?x=1")).toBe("rvt");
    expect(extensionFrom("https://example.com/download?id=9", "application/octet-stream")).toBeUndefined();
  });
});

describe("fileCandidatesFromHtml", () => {
  it("finds direct DWG and RFA links on a page", () => {
    const html = `
      <a href="/files/sofa.rfa">Sofa Revit family</a>
      <a href="https://families.draftsperson.net/files/chair.dwg">Chair CAD block</a>
      <a href="/about/">About</a>`;
    const files = fileCandidatesFromHtml(html, `${FAMILIES}/download/sofa/`, FAMILIES, []);
    expect(files.map((f) => [f.extension, f.url])).toEqual([
      ["rfa", `${FAMILIES}/files/sofa.rfa`],
      ["dwg", `${FAMILIES}/files/chair.dwg`],
    ]);
  });

  it("keeps signed download links as unknown, never guessed as pdf", () => {
    const html = `<a href="/download/sofa/?wpdmdl=2326&e=1798852224&h=abc123">Download Sofa family</a>`;
    const files = fileCandidatesFromHtml(html, `${FAMILIES}/download/sofa/`, FAMILIES, []);
    expect(files).toHaveLength(1);
    expect(files[0].extension).toBe("unknown");
    expect(files[0].source).toBe("scripted-output");
    expect(files[0].url).toContain("wpdmdl=2326");
  });

  it("keeps allowlisted cross-origin file links", () => {
    const html = `<a href="${BLOCKS}/files/lounge.dwg">Lounge block</a>`;
    const files = fileCandidatesFromHtml(html, `${FAMILIES}/download/sofa/`, FAMILIES, ["blocks.draftsperson.net"]);
    expect(files).toHaveLength(1);
    expect(files[0].extension).toBe("dwg");
  });

  it("drops non-allowlisted cross-origin file links", () => {
    const html = `
      <a href="https://evil.example.net/files/lounge.dwg">Lounge block</a>
      <a href="${BLOCKS}/files/lounge.dwg">Lounge block (sister site, not allowlisted here)</a>`;
    const files = fileCandidatesFromHtml(html, `${FAMILIES}/download/sofa/`, FAMILIES, []);
    expect(files).toHaveLength(0);
  });

  it("does not treat ordinary page links as file candidates", () => {
    const html = `<a href="/download-category/furniture/">Furniture</a><a href="/license/">License</a>`;
    const files = fileCandidatesFromHtml(html, `${FAMILIES}/`, FAMILIES, ["blocks.draftsperson.net"]);
    expect(files).toHaveLength(0);
  });
});

describe("isAllowedFileUrl", () => {
  it("allows same-origin and exact allowlisted hosts only", () => {
    expect(isAllowedFileUrl(new URL(`${FAMILIES}/a.rfa`), FAMILIES, [])).toBe(true);
    expect(isAllowedFileUrl(new URL(`${BLOCKS}/a.dwg`), FAMILIES, ["blocks.draftsperson.net"])).toBe(true);
    expect(isAllowedFileUrl(new URL("https://sub.blocks.draftsperson.net/a.dwg"), FAMILIES, ["blocks.draftsperson.net"])).toBe(false);
    expect(isAllowedFileUrl(new URL("https://blocks.draftsperson.net.evil.example/a.dwg"), FAMILIES, ["blocks.draftsperson.net"])).toBe(false);
    expect(isAllowedFileUrl(new URL("ftp://families.draftsperson.net/a.rfa"), FAMILIES, [])).toBe(false);
  });
});

describe("Content-Disposition filename parsing", () => {
  it("parses the live Draftsperson header shape", () => {
    const header = `attachment; filename="Furniture - Sofa - v2011.rfa"; filename*=UTF-8''Furniture%20-%20Sofa%20-%20v2011.rfa`;
    expect(parseContentDispositionFileName(header)).toBe("Furniture - Sofa - v2011.rfa");
    expect(parseContentDispositionFileName(`attachment; filename="1seater_lounge.dwg"`)).toBe("1seater_lounge.dwg");
  });

  it("strips paths and handles missing headers", () => {
    expect(parseContentDispositionFileName(`attachment; filename="../../etc/passwd.dwg"`)).toBe("passwd.dwg");
    expect(parseContentDispositionFileName(null)).toBeUndefined();
    expect(parseContentDispositionFileName("attachment")).toBeUndefined();
  });

  it("extension hint prefers filename over octet-stream content-type", () => {
    expect(extensionHintFor("Furniture - Sofa - v2011.rfa", `${FAMILIES}/download/sofa/?wpdmdl=2326`, "application/octet-stream")).toBe("rfa");
    expect(extensionHintFor(undefined, "https://example.com/files/model.ifc", "application/octet-stream")).toBe("ifc");
    expect(extensionHintFor(undefined, "https://example.com/download?id=9", "application/octet-stream")).toBeUndefined();
  });
});

// Phase 1.2 (2027-01-02): Kelvin's phone crawl visited the sofa page but
// found 0 files — signed ?wpdmdl= links were queued as crawl pages and
// every ambiguous candidate was dropped when the old server returned no
// filename for application/octet-stream.
import {
  candidateKey,
  inspectCandidateClientSide,
  parseContentDispositionFileName as parseClientFileName,
  resolveInspectedCandidate,
  robotsAllows,
  shouldEnqueueAsPage,
  type SupportedFileCandidate,
} from "../lib/mm-v2-pipeline";

describe("Phase 1.2 robots query patterns", () => {
  it("honors Disallow: /*?wpdmdl= against pathname+search", () => {
    const rules = ["/search/", "/*?wpdmdl="];
    expect(robotsAllows(new URL(`${FAMILIES}/download/sofa/?wpdmdl=2326&e=1&h=x`), rules)).toBe(false);
    expect(robotsAllows(new URL(`${FAMILIES}/download/sofa/`), rules)).toBe(true);
    expect(robotsAllows(new URL(`${FAMILIES}/search/sofa`), rules)).toBe(false);
    expect(robotsAllows(new URL(`${FAMILIES}/download-category/furniture`), rules)).toBe(true);
  });
});

describe("Phase 1.2 page enqueue predicate", () => {
  it("never queues scripted downloads or file links as pages", () => {
    expect(shouldEnqueueAsPage(new URL(`${FAMILIES}/download/sofa/?wpdmdl=2326&ind=0`))).toBe(false);
    expect(shouldEnqueueAsPage(new URL(`${BLOCKS}/files/lounge.dwg`))).toBe(false);
    expect(shouldEnqueueAsPage(new URL(`${FAMILIES}/download/sofa/`))).toBe(true);
    expect(shouldEnqueueAsPage(new URL(`${FAMILIES}/download-category/furniture`))).toBe(true);
  });

  it("dedupes signed variants of the same file by wpdmdl id", () => {
    const a = candidateKey(`${FAMILIES}/download/sofa/?wpdmdl=2326&ind=0&e=1&h=a`);
    const b = candidateKey(`${FAMILIES}/download/sofa/?wpdmdl=2326&ind=1&e=2&h=b`);
    const c = candidateKey(`${FAMILIES}/download/chair/?wpdmdl=99&ind=0`);
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});

describe("Phase 1.2 client inspection fallback", () => {
  const sofa: SupportedFileCandidate = {
    url: `${FAMILIES}/download/sofa/?wpdmdl=2326&e=1&h=x`,
    extension: "unknown",
    title: "Download",
    source: "scripted-output",
  };
  const headers = (map: Record<string, string>) => ({
    get: (name: string) => map[name.toLowerCase()] ?? null,
  });

  it("resolves .rfa from HEAD Content-Disposition (octet-stream)", async () => {
    const fetchImpl = async () => ({
      ok: true, status: 200, url: sofa.url,
      headers: headers({
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename="Furniture - Sofa - v2011.rfa"; filename*=UTF-8''Furniture%20-%20Sofa%20-%20v2011.rfa`,
      }),
    });
    const meta = await inspectCandidateClientSide(sofa.url, fetchImpl as never);
    expect(meta?.fileName).toBe("Furniture - Sofa - v2011.rfa");
    expect(meta?.extension).toBe("rfa");
    expect(resolveInspectedCandidate(sofa, meta).extension).toBe("rfa");
  });

  it("falls back to Range GET when HEAD is refused", async () => {
    const methods: string[] = [];
    const fetchImpl = async (_url: string, init: { method: string }) => {
      methods.push(init.method);
      return init.method === "HEAD"
        ? { ok: false, status: 405, url: sofa.url, headers: headers({}) }
        : { ok: false, status: 206, url: sofa.url, headers: headers({
            "content-type": "application/octet-stream",
            "content-disposition": `attachment; filename="1seater_lounge.dwg"`,
          }) };
    };
    const meta = await inspectCandidateClientSide(sofa.url, fetchImpl as never);
    expect(methods).toEqual(["HEAD", "GET"]);
    expect(meta?.extension).toBe("dwg");
  });

  it("keeps the candidate as unknown instead of dropping it", async () => {
    const fetchImpl = async () => { throw new Error("Connection reset"); };
    const meta = await inspectCandidateClientSide(sofa.url, fetchImpl as never);
    expect(meta).toBeNull();
    const kept = resolveInspectedCandidate(sofa, meta);
    expect(kept.extension).toBe("unknown");
    expect(kept.url).toBe(sofa.url);
    expect(parseClientFileName(`attachment; filename*=UTF-8''Sofa%20v2011.rfa`)).toBe("Sofa v2011.rfa");
  });
});

// Phase 1.3 (2027-01-02): detail page crawled whole site (93 pages) before
// inspection. Detail pages now crawl as a single page.
import { effectiveMaxPages, isDetailPageUrl } from "../lib/mm-v2-pipeline";

describe("Phase 1.3 detail-page fast path", () => {
  it("matches Draftsperson detail pages only", () => {
    expect(isDetailPageUrl(new URL(`${FAMILIES}/download/sofa/`))).toBe(true);
    expect(isDetailPageUrl(new URL(`${BLOCKS}/download/1-seater-lounge`))).toBe(true);
    expect(isDetailPageUrl(new URL(`${FAMILIES}/download-category/furniture/`))).toBe(false);
    expect(isDetailPageUrl(new URL(`${FAMILIES}/`))).toBe(false);
    expect(isDetailPageUrl(new URL(`${FAMILIES}/download/sofa/?wpdmdl=2326&e=1&h=x`))).toBe(false);
    expect(isDetailPageUrl(new URL("https://www.effectivegroup.org/download/sofa/"))).toBe(false);
    expect(isDetailPageUrl(new URL(`${FAMILIES}/download/`))).toBe(false);
    expect(isDetailPageUrl(new URL(`${FAMILIES}/download/sofa/extra/`))).toBe(false);
  });

  it("caps detail crawls at 1 page, leaves other crawls at policy cap", () => {
    const policy = {
      maxPages: 500, requestDelayMs: 900, maxRequestsPerHost: 650,
      respectRobots: true, allowedFileHosts: ["blocks.draftsperson.net", "families.draftsperson.net"],
    };
    expect(effectiveMaxPages(new URL(`${FAMILIES}/download/sofa/`), policy)).toBe(1);
    expect(effectiveMaxPages(new URL(`${FAMILIES}/download-category/furniture/`), policy)).toBe(500);
    expect(effectiveMaxPages(new URL("https://www.effectivegroup.org/"), policy)).toBe(500);
  });
});

// Phase 1.4 (2027-01-02): sofa detail fetch failed once with
// "Fetch request has been canceled" and was not retried; server fallback
// (old Manus server, no crawl.fetchPage) was tried first every page.
import { fetchHtml, isServerFallbackDisabled, isServerFallbackUnavailable, isTransientFetchError, setServerFetchFallback } from "../lib/mm-pipeline";
import { vi, afterEach } from "vitest";

describe("Phase 1.4 fetch reliability", () => {
  afterEach(() => { vi.unstubAllGlobals(); setServerFetchFallback(null); });

  it("treats canceled/cancelled as transient, 404 as permanent", () => {
    expect(isTransientFetchError("Fetch request has been canceled")).toBe(true);
    expect(isTransientFetchError("Fetch request has been cancelled")).toBe(true);
    expect(isTransientFetchError("HTTP 404")).toBe(false);
    expect(isServerFallbackUnavailable('No procedure found on path "crawl.fetchPage"')).toBe(true);
    expect(isServerFallbackUnavailable("HTTP 500")).toBe(false);
  });

  it("retries a canceled direct fetch and succeeds without server", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () => {
      calls++;
      if (calls === 1) throw new Error("Fetch request has been canceled");
      return { ok: true, status: 200, headers: { get: () => "text/html" }, text: async () => "<html>sofa</html>" };
    });
    const server = vi.fn(async () => "<html>server</html>");
    setServerFetchFallback(server);
    await expect(fetchHtml("https://families.draftsperson.net/download/sofa/", 1000, 3)).resolves.toContain("sofa");
    expect(calls).toBe(2);
    expect(server).not.toHaveBeenCalled(); // direct first
  }, 10000);

  it("disables server fallback for session after procedure-not-found", async () => {
    vi.stubGlobal("fetch", async () => { throw new Error("Network request failed"); });
    const server = vi.fn(async () => { throw new Error('No procedure found on path "crawl.fetchPage"'); });
    setServerFetchFallback(server);
    await expect(fetchHtml("https://example.com/a", 1000, 1)).rejects.toThrow(/server fallback also failed/);
    expect(isServerFallbackDisabled()).toBe(true);
    await expect(fetchHtml("https://example.com/b", 1000, 1)).rejects.toThrow(/Network request failed/);
    expect(server).toHaveBeenCalledTimes(1); // not retried per page
  });
});
