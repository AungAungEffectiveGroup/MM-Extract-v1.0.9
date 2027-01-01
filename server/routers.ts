import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createDeckPptx } from "./pptx";
import { extensionFrom, type SupportedExtension } from "../lib/mm-v2-pipeline";
import { lookup } from "node:dns/promises";
import net from "node:net";
import { z } from "zod";

const MYANMAR_TRANSLATION_STYLE = "Legacy translation route retained for compatibility; MM Extract v2 does not use translation.";

// gpt-6.1-sol is the production default; bulk demo runs may set MM_TRANSLATION_MODEL
// to a cheaper listed model without editing this file.
const TRANSLATION_MODEL = process.env.MM_TRANSLATION_MODEL?.trim() || "gpt-6.1-sol";
const TRANSLATION_MAX_TOKENS = Number(process.env.MM_TRANSLATION_MAX_TOKENS ?? 4096);
const TRANSLATION_REASONING = process.env.MM_TRANSLATION_REASONING?.trim();

// ---- server-side page fetch (fallback when the phone's connection is reset) ----
const isPrivateAddress = (address: string): boolean => {
  if (net.isIPv4(address)) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  const v6 = address.toLowerCase();
  return v6 === "::1" || v6 === "::" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("::ffff:");
};

const assertPublicHttpUrl = async (value: string): Promise<URL> => {
  const url = new URL(value);
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http(s) URLs are allowed");
  if (url.username || url.password) throw new Error("Credentials in URL are not allowed");
  if (url.port && url.port !== "80" && url.port !== "443") throw new Error("Port not allowed");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("Host not allowed");
  const addresses = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.length === 0 || addresses.some((entry) => isPrivateAddress(entry.address))) {
    throw new Error("Host not allowed");
  }
  return url;
};

type FetchedPage = {
  html: string;
  contentType: string;
  status: number;
  finalUrl: string;
};

const fetchPublicPage = async (value: string): Promise<FetchedPage> => {
  let current = await assertPublicHttpUrl(value);
  for (let hop = 0; hop < 4; hop++) {
    const response = await fetch(current, {
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
      headers: {
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "User-Agent": "Mozilla/5.0 (compatible; MMExtract/1.0)",
      },
    });
    if (response.status >= 300 && response.status < 400 && response.headers.get("location")) {
      current = await assertPublicHttpUrl(new URL(response.headers.get("location")!, current).href);
      continue;
    }
    const type = response.headers.get("content-type") || "";
    if (!response.ok) throw new Error(`HTTP ${response.status} (${type || "unknown content type"})`);
    if (type && !/html|xml|text/i.test(type)) throw new Error(`Not an HTML page (${type})`);
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > 3_000_000) throw new Error("Page is too large");
    return {
      html: new TextDecoder("utf-8").decode(buffer),
      contentType: type,
      status: response.status,
      finalUrl: current.href,
    };
  }
  throw new Error("Too many redirects");
};

type ResourceInspection = {
  url: string;
  finalUrl: string;
  status: number;
  contentType: string;
  contentLength?: number;
  /** Original filename from Content-Disposition, when the server sends one. */
  fileName?: string;
  /**
   * Supported extension resolved from filename, then final URL, then
   * content-type. This is what identifies CAD/BIM downloads served as
   * application/octet-stream (e.g. Draftsperson .dwg/.rfa, verified
   * 2027-01-02); absent when nothing supported could be resolved.
   */
  extensionHint?: SupportedExtension;
  redirectChain: string[];
};

/**
 * Parse a filename out of a Content-Disposition header.
 * Handles RFC 5987 filename*=UTF-8''... (preferred) and plain
 * filename="..." / filename=... forms. Returns a bare filename only:
 * any path segments or control characters are stripped.
 */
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

/** Extension hint for an inspected resource: filename beats URL beats type. */
export const extensionHintFor = (
  fileName: string | undefined,
  finalUrl: string,
  contentType: string,
): SupportedExtension | undefined =>
  (fileName ? extensionFrom(fileName) : undefined) ?? extensionFrom(finalUrl, contentType);

const inspectPublicResource = async (value: string): Promise<ResourceInspection> => {
  let current = await assertPublicHttpUrl(value);
  const redirectChain = [current.href];
  for (let hop = 0; hop < 5; hop++) {
    let response = await fetch(current, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
      headers: { Accept: "*/*", "User-Agent": "MMExtract/2.0 (respectful resource discovery)" },
    });
    if (response.status === 405 || response.status === 501) {
      response = await fetch(current, {
        redirect: "manual",
        signal: AbortSignal.timeout(15_000),
        headers: { Accept: "*/*", Range: "bytes=0-0", "User-Agent": "MMExtract/2.0 (respectful resource discovery)" },
      });
    }
    if (response.status >= 300 && response.status < 400 && response.headers.get("location")) {
      current = await assertPublicHttpUrl(new URL(response.headers.get("location")!, current).href);
      redirectChain.push(current.href);
      continue;
    }
    const length = Number(response.headers.get("content-length") || "");
    const contentType = response.headers.get("content-type") || "";
    const fileName = parseContentDispositionFileName(response.headers.get("content-disposition"));
    const extensionHint = extensionHintFor(fileName, current.href, contentType);
    return {
      url: value,
      finalUrl: current.href,
      status: response.status,
      contentType,
      ...(Number.isFinite(length) && length > 0 ? { contentLength: length } : {}),
      ...(fileName ? { fileName } : {}),
      ...(extensionHint ? { extensionHint } : {}),
      redirectChain,
    };
  }
  throw new Error("Too many redirects");
};

export const appRouter = router({
  crawl: router({
    fetchPage: publicProcedure
      .input(z.object({ url: z.string().url().max(2000) }))
      .mutation(async ({ input }) => await fetchPublicPage(input.url)),
    inspectResource: publicProcedure
      .input(z.object({ url: z.string().url().max(2000) }))
      .mutation(async ({ input }) => await inspectPublicResource(input.url)),
  }),
  deck: router({
    exportPptx: publicProcedure
      .input(z.object({
        title: z.string().trim().max(200).default("MM Extract Documentation Deck"),
        pages: z.array(z.object({
          title: z.string().max(500),
          url: z.string().url().max(2_000),
          category: z.string().max(200),
          content: z.string().max(40_000),
        })).min(1).max(100),
      }))
      .mutation(async ({ input }) => {
        const buffer = await createDeckPptx(input.title, input.pages);
        return {
          fileName: "MM-Extract-deck.pptx",
          mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          base64: buffer.toString("base64"),
        };
      }),
  }),
  translation: router({
    translate: publicProcedure
      .input(z.object({ text: z.string().min(1).max(18_000) }))
      .mutation(async ({ input }) => {
        const result = await invokeLLM({
          model: TRANSLATION_MODEL,
          maxTokens: TRANSLATION_MAX_TOKENS,
          ...(TRANSLATION_REASONING ? { reasoning: { effort: TRANSLATION_REASONING } } : {}),
          messages: [
            { role: "system", content: MYANMAR_TRANSLATION_STYLE },
            { role: "user", content: input.text },
          ],
        });
        const content = result.choices[0]?.message.content;
        const translated = typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content.filter((part) => part.type === "text").map((part) => part.text).join("")
            : "";
        if (!translated.trim()) throw new Error("Style-aware translation returned empty content");
        return { text: translated.trim() };
      }),
  }),
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), {
        ...cookieOptions,
        maxAge: -1,
      });
      return {
        success: true,
      } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
