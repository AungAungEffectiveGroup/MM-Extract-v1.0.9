import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { lookup } from "node:dns/promises";
import net from "node:net";
import { z } from "zod";

const MYANMAR_TRANSLATION_STYLE = `You translate technical documentation into formal, textbook-like written Myanmar for a learning resource. The reader must be able to study the page as instructional material.

Follow these rules exactly:
- Translate the complete source content in its original order. Do not summarize, omit, merge, or add information.
- Preserve headings, subheadings, numbered steps, bullet points, examples, definitions, warnings, qualifiers, formulas, important repetition, and the relationship between each heading and its explanation. Do not merge separate sections into one paragraph.
- Use natural Myanmar explanatory prose, not word-for-word machine translation and not literary or poetic language. Be instructional, precise, and readable: explain what a feature is, why it matters, and how to use it.
- Use formal written endings such as ဖြစ်သည်, ပြုလုပ်နိုင်သည်, လိုအပ်သည်, ရှိသည်, and ရမည်. Never use casual endings such as ပါတယ်, မယ်, နော်, ဘာလဲ, ဖြစ်တယ်, or ရတယ်.
- Rewrite grammar naturally instead of translating word by word. For example, translate "Run the command \`python --version\` to check the installed version." as "ထည့်သွင်းထားသော version ကို စစ်ဆေးရန် \`python --version\` command ကို run ပြုလုပ်ရမည်။" Do not write "run ရမယ်" or "လုပ်မယ်".
- Keep standard English product, SEO, web, and programming terms in English, and explain the meaning in Myanmar around the English term instead of replacing it with an unclear literal translation. Examples: Property, Verify ownership, Click, Impression, CTR, Crawl, Fetch, Index, Googlebot, Canonical, robots.txt, Sitemap, Render, Manual action, URL Inspection, Core Web Vitals.
- Keep product names, UI labels, code, Markdown code spans, commands, URLs, file names, error messages, and formulas exact. Preserve every source link and the source attribution.
- Preserve Markdown headings, lists, links, warnings, code blocks, line order, and paragraph boundaries.
- Keep every Markdown heading on its own line with its original # markers, and translate only the heading text. Never place a heading marker inside a sentence or merge a heading into the paragraph below it.
- Do not add a preface, conclusion, translator note, or quotation marks. Return only the translated Markdown.
- When a sentence is awkward in English, rewrite it into clear Myanmar while preserving its exact meaning and qualifiers.`;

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

export const appRouter = router({
  crawl: router({
    fetchPage: publicProcedure
      .input(z.object({ url: z.string().url().max(2000) }))
      .mutation(async ({ input }) => await fetchPublicPage(input.url)),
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
