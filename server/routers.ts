import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { createDeckPptx } from "./pptx";
import { lookup } from "node:dns/promises";
import net from "node:net";
import { z } from "zod";

const MYANMAR_TRANSLATION_STYLE = `You translate technical documentation into natural, clear Myanmar prose for a learning resource. The reader should feel that a Myanmar writer is explaining the material directly and helpfully, not that English sentences were converted word by word.

Follow these rules exactly:
- Translate the complete source content in its original order. Do not summarize, omit, merge, or add information.
- Preserve headings, subheadings, numbered steps, bullet points, examples, definitions, warnings, qualifiers, formulas, important repetition, and the relationship between each heading and its explanation. Do not merge separate sections into one paragraph.
- Use natural explanatory sentence patterns such as "ဒီလမ်းညွှန်စာအုပ်ကို ဖတ်ရှုလေ့လာမယ်ဆိုရင် ...", "ဒါမှ ... နိုင်မှာပါ", and "... နဲ့အမျှ ... လုပ်နိုင်လာမှာပါ" when they make the explanation clearer. Do not force every sentence into stiff legal or bureaucratic endings such as ဤ..., ဖြစ်သည်, and ရမည်.
- Explain ideas as a Myanmar writer would: use natural connectors such as ဒါကြောင့်, ဒါမှ, အဲ့ဒီအတွက်, နဲ့အမျှ, and အလွယ်တကူ where appropriate. Keep the tone friendly and instructional, but do not add personal opinions or unrelated commentary.
- Rewrite grammar naturally instead of translating word by word. For example, translate "Markdown is a lightweight markup language used to add formatting to plain text documents." as "Markdown ဆိုတာက ရိုးရိုးစာသားချည်းသက်သက် (Plain Text) နဲ့ရေးထားတဲ့ စာကို Format ချပြီး စနစ်တကျရေးသားနိုင်အောင် အသုံးပြုတဲ့ lightweight markup language တစ်မျိုး ဖြစ်ပါတယ်။"
- Keep standard English product, SEO, web, and programming terms in English when they are useful, and explain the meaning in Myanmar around the English term instead of replacing it with an unclear literal translation. Examples: Property, Verify ownership, Click, Impression, CTR, Crawl, Fetch, Index, Googlebot, Canonical, robots.txt, Sitemap, Render, Manual action, URL Inspection, Core Web Vitals, presentation, slide, and Callouts.
- Preserve every URL target exactly, but translate the human-readable Markdown link label into natural Myanmar. Do not leave a full English article title or instruction inside a link just because it is a link. For example, transform `[How do I delete a slide?](URL)` into `[Slide တစ်ခုကို ဘယ်လိုဖျက်မလဲ?](URL)`, `[See all 11 articles](URL)` into `[ဆောင်းပါး ၁၁ ခုလုံးကို ကြည့်ရန်](URL)`, and `[Controls](URL)` into `[ထိန်းချုပ်မှုများ (Controls)](URL)`. Keep brand names such as `Beautiful.ai` exact, and keep a useful English technical term in parentheses only when it helps the reader identify the UI feature; do not repeat the full English sentence or title unnecessarily.
- Keep code, Markdown code spans, commands, file names, error messages, formulas, product names, and source attribution exact. For normal prose and article headings, translate the meaning fully and naturally; do not preserve the English sentence beside the Myanmar translation unless the source explicitly requires the original wording.
- Preserve Markdown headings, lists, links, warnings, code blocks, line order, and paragraph boundaries.
- Keep every Markdown heading on its own line with its original # markers, and translate only the heading text. Never place a heading marker inside a sentence or merge a heading into the paragraph below it.
- Do not add a preface, conclusion, translator note, or quotation marks. Return only the translated Markdown.
- When a sentence is awkward in English, rewrite it into clear Myanmar while preserving its exact meaning and qualifiers. Prefer direct explanatory wording such as `ဒီစာမျက်နှာမှာ presentation တွေဖန်တီးတာ၊ slide တွေပြင်ဆင်တာနဲ့ ဆက်စပ်တဲ့အကြောင်းအရာတွေကို လေ့လာနိုင်ပါတယ်။` Avoid mechanical wording such as `သင်သည် ... ပြုလုပ်ရမည်ဖြစ်သည်` or lists of translated words without a complete natural sentence.`;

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
