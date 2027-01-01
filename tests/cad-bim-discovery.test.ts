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
