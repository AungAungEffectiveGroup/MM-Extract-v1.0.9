import Ionicons from "@expo/vector-icons/Ionicons";
import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import {
  BROWSER_COMPATIBLE_HEADERS,
  composeMarkdown,
  crawlSameOrigin,
  findDuplicates,
  extractLinks,
  fetchHtml,
  setServerFetchFallback,
  fileNameFor,
  htmlToMarkdown,
  intelligentTopicFor,
  type PageDoc,
  type PageLink,
} from "@/lib/mm-pipeline";
import { buildV2Report, buildV2Reports, candidateKey, crawlForSupportedFiles, extensionFrom, inspectCandidateClientSide, resolveInspectedCandidate, SUPPORTED_EXTENSIONS, type SupportedFileCandidate, type V2CrawlResult } from "@/lib/mm-v2-pipeline";
import { requestExportFolder, shareFile, writeExportFolder, writeZip } from "@/lib/mm-files";
import * as LegacyFileSystem from "expo-file-system/legacy";
import { trpc } from "@/lib/trpc";

type ReviewMode = "archive" | "topics";
type ResultTab = "related";

type ExtractedContent = {
  title: string;
  text: string;
  headings: string[];
  statusLabel: string;
  sourceType: "HTML" | "JSON" | "TEXT";
  sourceUrl?: string;
  markdown?: string;
  links?: PageLink[];
  initialHtml?: string;
};

type ExtractorError = {
  title: string;
  message: string;
  detail: string;
};

const palette = {
  canvas: "#151619",
  canvasSoft: "#1C1D21",
  ink: "#171923",
  paper: "#FCFCFB",
  muted: "#A5A8B9",
  mutedDark: "#6D7182",
  blue: "#2F66E8",
  blueSoft: "#E9F0FF",
  yellow: "#F4D995",
  yellowSoft: "#FFF3CF",
  red: "#B63D43",
  redSoft: "#F8DCDE",
  green: "#169A6A",
  border: "#E2E3E8",
};

const SAMPLE_CONTENT: ExtractedContent = {
  title: "Myanmar Chapters — Documentation Deck",
  text: "Documentation စာမျက်နှာမှ ဖတ်ရှုရလွယ်ကူသော အကြောင်းအရာကို စုစည်းပြီး presentation အဖြစ် ပြန်လည်အသုံးပြုနိုင်ရန် ပြင်ဆင်ထားပါသည်။ Source link ကို စစ်ဆေးပြီးနောက် ခေါင်းစဉ်၊ အဓိကအချက်များနှင့် ဆက်စပ်စာမျက်နှာများကို ပြန်လည်တင်ပြပေးပါမည်။",
  headings: ["Getting started", "Core concepts", "Related pages"],
  statusLabel: "Sample content",
  sourceType: "TEXT",
};

// Sensible MIME per extension for the Android export folder. CAD/BIM
// downloads often arrive as application/octet-stream; .rfa/.rvt/.ifc have
// no widely registered MIME type, so octet-stream is the honest value.
const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  zip: "application/zip",
  rar: "application/vnd.rar",
  "7z": "application/x-7z-compressed",
  epub: "application/epub+zip",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  dwg: "image/vnd.dwg",
  dxf: "image/vnd.dxf",
  rfa: "application/octet-stream",
  rvt: "application/octet-stream",
  ifc: "application/octet-stream",
};

const normalizeText = (value: string) =>
  value
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();

const TRANSLATION_CHUNK_LIMIT = 7_000;

const splitMarkdownForTranslation = (markdown: string): string[] => {
  const chunks: string[] = [];
  let current: string[] = [];
  let currentLength = 0;
  let inFence = false;

  const pushCurrent = () => {
    const value = current.join("\n").trim();
    if (value) chunks.push(value);
    current = [];
    currentLength = 0;
  };

  for (const line of markdown.split("\n")) {
    const nextLength = currentLength + line.length + (current.length ? 1 : 0);
    const isFence = /^\s*```/.test(line);
    const isBoundary = line.trim() === "" || /^\s{0,3}#{1,6}\s/.test(line);
    if (current.length && nextLength > TRANSLATION_CHUNK_LIMIT && !inFence && isBoundary) {
      pushCurrent();
    }
    current.push(line);
    currentLength += line.length + (current.length > 1 ? 1 : 0);
    if (isFence) inFence = !inFence;
  }
  pushCurrent();

  // A single unusually long paragraph still must stay below the server input limit.
  return chunks.flatMap((chunk) => {
    if (chunk.length <= 16_000) return [chunk];
    const parts: string[] = [];
    for (let offset = 0; offset < chunk.length; offset += TRANSLATION_CHUNK_LIMIT) {
      parts.push(chunk.slice(offset, offset + TRANSLATION_CHUNK_LIMIT));
    }
    return parts;
  });
};

const deckCategoryFor = (url: string) => {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    return parts[1] || parts[0] || "main";
  } catch {
    return "main";
  }
};

const documentFingerprintFor = (doc: PageDoc) => {
  const title = doc.title.replace(/\s+/g, " ").trim().toLowerCase();
  const content = doc.markdown
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[`*_>#\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  return `${title}|${content.length}|${content}`;
};

const deckExclusionReasonFor = (doc: PageDoc) => {
  const title = doc.title.toLowerCase();
  let path = "";
  try {
    path = new URL(doc.url).pathname.replace(/\/+$/, "").toLowerCase();
  } catch {
    // Keep the default path for malformed or sample URLs.
  }
  if (doc.status === "error") return "Fetch မအောင်မြင်ပါ";
  if (doc.markdown.trim().length < 240) return "အကြောင်းအရာတိုလွန်းပါသည်";
  if (/\/(tutorial|how-to|explanation|reference|topics)$/.test(path) || /^(home|handbook|index|contents?)\b/.test(title)) {
    return "အုပ်စုအညွှန်းစာမျက်နှာ ဖြစ်ပါသည်";
  }
  return null;
};

const decodeEntities = (value: string) =>
  value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

const stripHtml = (html: string) =>
  decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>|<\/div>|<\/section>|<\/article>|<\/li>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .split("\n")
    .map(normalizeText)
    .filter(Boolean)
    .join(" ");

const extractTag = (html: string, tag: string) => {
  const match = html.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? normalizeText(stripHtml(match[1])) : "";
};

const parseHtml = (html: string, statusLabel: string, pageUrl: string): ExtractedContent => {
  const text = stripHtml(html);
  const headings = Array.from(html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi))
    .map((match) => normalizeText(stripHtml(match[1])))
    .filter(Boolean)
    .slice(0, 5);

  if (text.length < 24) {
    throw new Error("The page did not contain enough readable text.");
  }

  return {
    title: extractTag(html, "title") || headings[0] || "Documentation page",
    text: text.slice(0, 1800),
    headings,
    statusLabel,
    sourceType: "HTML",
    sourceUrl: pageUrl,
    markdown: htmlToMarkdown(html, pageUrl).markdown,
    links: extractLinks(html, pageUrl),
    initialHtml: html,
  };
};

const parseJson = (body: string, statusLabel: string): ExtractedContent => {
  const data = JSON.parse(body) as unknown;
  const text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
  if (!text || text.length < 8) {
    throw new Error("The JSON response was empty.");
  }
  return {
    title: "Structured documentation response",
    text: text.slice(0, 1800),
    headings: ["JSON response", "Structured data", "Ready for review"],
    statusLabel,
    sourceType: "JSON",
  };
};

const extractFromUrl = async (url: string): Promise<ExtractedContent> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    let response: Response;
    try {
      response = await fetch(url, {
        headers: { Accept: "text/html,application/json,text/plain;q=0.9" },
        signal: controller.signal,
      });
    } catch {
      // The browser can be blocked by CORS even when the page is public.
      // Use the new server fetch route for the starting page as well.
      const html = await fetchHtml(url);
      return parseHtml(html, "Server fetch · text/html", url);
    }
    const body = await response.text();
    const contentType = response.headers.get("content-type") || "unknown";
    const statusLabel = `HTTP ${response.status} · ${contentType.split(";")[0]}`;
    const trimmed = body.trim();
    const startsLikeHtml = /^\s*</.test(trimmed);
    const expectsJson = contentType.toLowerCase().includes("json");

    if (!response.ok) {
      throw new Error(`${statusLabel} · ${trimmed.slice(0, 120) || "Empty response"}`);
    }

    // The reported bug happens when an HTML error/login page is parsed as JSON.
    // Detect it before JSON.parse so the user receives a useful recovery path.
    if (expectsJson && startsLikeHtml) {
      throw new Error(
        "JSON Parse error: Unexpected character: < — server က JSON အစား HTML page ပြန်ပေးထားပါတယ်။",
      );
    }

    if (expectsJson || /^[{[]/.test(trimmed)) {
      try {
        return parseJson(body, statusLabel);
      } catch (error) {
        if (startsLikeHtml) {
          throw new Error(
            "JSON Parse error: Unexpected character: < — response ကို HTML အဖြစ် ပြန်စစ်ပြီး retry လုပ်ပါ။",
          );
        }
        throw error;
      }
    }

    if (contentType.toLowerCase().includes("html") || startsLikeHtml) {
      return parseHtml(body, statusLabel, url);
    }

    if (trimmed.length < 8) {
      throw new Error("Empty response — ဒီ link က content မပြန်ပေးပါ။");
    }

    return {
      title: "Plain text documentation",
      text: normalizeText(trimmed).slice(0, 1800),
      headings: ["Plain text response", "Ready for review"],
      statusLabel,
      sourceType: "TEXT",
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timeout — link ကို ပြန်စစ်ပြီး retry လုပ်ပါ။");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const friendlyError = (error: unknown): ExtractorError => {
  const detail = error instanceof Error ? error.message : "Unknown extraction error";
  if (detail.includes("Unexpected character: <")) {
    return {
      title: "Link response ကို စစ်ဆေးရန်လိုပါသည်",
      message: "JSON အစား HTML page ပြန်ရလာတာကြောင့် parse မဖြစ်ခဲ့ပါ။ ဒီ app က response type ကို အရင်စစ်ပြီး ပြန်ထုတ်ပေးပါမယ်။",
      detail,
    };
  }
  if (detail.includes("timeout")) {
    return {
      title: "Link က အချိန်ကြာနေပါသည်",
      message: "Server response မရသေးပါ။ URL ကို စစ်ပြီး ခဏအကြာမှာ ပြန်ကြိုးစားပါ။",
      detail,
    };
  }
  return {
    title: "Extract မအောင်မြင်ပါ",
    message: "ဒီ link ကို ဖွင့်လို့ရမရ စစ်ပါ။ Login လိုတဲ့ private page ဖြစ်ရင် public documentation link ကို သုံးပါ။",
    detail,
  };
};

function Stepper({ activeStep }: { activeStep: number }) {
  const steps = ["Source", "Review", "Export"];
  return (
    <View style={styles.stepper}>
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const active = stepNumber <= activeStep;
        return (
          <View key={step} style={styles.stepItem}>
            <View style={[styles.stepCircle, active && styles.stepCircleActive]}>
              <Text style={[styles.stepNumber, active && styles.stepNumberActive]}>
                {String(stepNumber).padStart(2, "0")}
              </Text>
            </View>
            <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{step}</Text>
            {index < steps.length - 1 ? (
              <View style={[styles.stepLine, stepNumber < activeStep && styles.stepLineActive]} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function PaperBadge() {
  return (
    <View style={styles.badgeWrap}>
      <View style={styles.paperBadge}>
        <Text style={styles.badgeKicker}>GET</Text>
        <Text style={styles.badgeMark}>SUPPORTED</Text>
        <Text style={styles.badgeMyanmar}>FILES</Text>
      </View>
    </View>
  );
}

function ErrorAlert({ error, onRetry }: { error: ExtractorError; onRetry: () => void }) {
  return (
    <View style={styles.errorCard}>
      <View style={styles.errorIcon}>
        <Ionicons name="alert" size={24} color={palette.paper} />
      </View>
      <View style={styles.errorCopy}>
        <Text style={styles.errorTitle}>{error.title}</Text>
        <Text style={styles.errorMessage}>{error.message}</Text>
        <Text style={styles.errorDetail}>{error.detail}</Text>
        <Pressable onPress={onRetry} style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
          <Ionicons name="refresh" size={16} color={palette.red} />
          <Text style={styles.retryText}>ပြန်ကြိုးစားမယ်</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const [url, setUrl] = useState("https://support.beautiful.ai/");
  const [isExtracting, setIsExtracting] = useState(false);
  const [content, setContent] = useState<ExtractedContent | null>(null);
  const [error, setError] = useState<ExtractorError | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>("related");
  const [exported, setExported] = useState(false);
  const [urlTouched, setUrlTouched] = useState(false);
  const [toast, setToast] = useState("");
  const [docs, setDocs] = useState<PageDoc[]>([]);
  const [progressText, setProgressText] = useState("");
  const [reviewQuery, setReviewQuery] = useState("");
  const [visibleDocCount, setVisibleDocCount] = useState(50);
  const [reviewMode, setReviewMode] = useState<ReviewMode>("archive");
  const [dupOnly, setDupOnly] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<string[]>([]);
  const docsRef = useRef<PageDoc[]>([]);
  const cancelRef = useRef(false);
  const [archiveSelectedUrls, setArchiveSelectedUrls] = useState<string[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [v2Result, setV2Result] = useState<V2CrawlResult | null>(null);
  const [v2Files, setV2Files] = useState<SupportedFileCandidate[]>([]);
  const [v2SelectedUrls, setV2SelectedUrls] = useState<string[]>([]);
  const [v2FolderUri, setV2FolderUri] = useState<string | null>(null);
  const [v2Progress, setV2Progress] = useState("");
  const [v2Busy, setV2Busy] = useState(false);
  const [v2Crawling, setV2Crawling] = useState(false);
  const v2CancelRef = useRef(false);
  const inspectResourceMutation = trpc.crawl.inspectResource.useMutation();
  const serverFetchMutation = trpc.crawl.fetchPage.useMutation();
  const serverFetchRef = useRef(serverFetchMutation.mutateAsync);
  serverFetchRef.current = serverFetchMutation.mutateAsync;
  setServerFetchFallback(async (pageUrl) => (await serverFetchRef.current({ url: pageUrl })).html);

  const isValidUrl = useMemo(() => {
    try {
      const parsed = new URL(url.trim());
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, [url]);

  const filteredDocs = useMemo(() => {
    const query = reviewQuery.trim().toLowerCase();
    if (!query) return docs;
    return docs.filter((doc) => `${doc.title} ${doc.url} ${doc.status}`.toLowerCase().includes(query));
  }, [docs, reviewQuery]);

  docsRef.current = docs;

  // duplicate page url -> original page url (same canonical URL or identical content)
  const dupMap = useMemo(() => findDuplicates(docs), [docs]);

  const visibleDocs = useMemo(
    () => (dupOnly ? filteredDocs.filter((doc) => dupMap.has(doc.url)) : filteredDocs),
    [filteredDocs, dupOnly, dupMap],
  );

  const topics = useMemo(() => {
    const groups = new Map<string, PageDoc[]>();
    for (const doc of docs) {
      if (doc.status === "error" && !doc.markdown) continue;
      const topic = intelligentTopicFor(doc);
      groups.set(topic, [...(groups.get(topic) ?? []), doc]);
    }
    return Array.from(groups.entries()).map(([topic, list]) => ({
      topic,
      docs: list,
      done: list.filter((doc) => doc.status === "done").length,
      dupes: list.filter((doc) => dupMap.has(doc.url)).length,
    }));
  }, [docs, dupMap]);


  const selectedArchiveDocs = useMemo(
    () => docs.filter((doc) => archiveSelectedUrls.includes(doc.url)),
    [docs, archiveSelectedUrls],
  );


  const runExtraction = async (useSample = false) => {
    setUrlTouched(true);
    setExported(false);
    setToast("");
    setReviewMode("archive");
    setArchiveSelectedUrls([]);
    if (useSample) {
      setReviewQuery("");
      setVisibleDocCount(50);
      setContent(SAMPLE_CONTENT);
      setDocs([
        { url: "sample", title: SAMPLE_CONTENT.title, markdown: SAMPLE_CONTENT.text, translated: "", status: "done" },
      ]);
      setError(null);
      setToast("Sample content ကို Review အတွက် ပြင်ဆင်ပြီးပါပြီ");
      return;
    }
    if (!isValidUrl) {
      setContent(null);
      setError({
        title: "URL မမှန်ကန်ပါ",
        message: "http:// သို့မဟုတ် https:// နဲ့ စတဲ့ public documentation link ကို ထည့်ပါ။",
        detail: "Example: https://support.beautiful.ai/",
      });
      return;
    }

    setIsExtracting(true);
    setContent(null);
    setError(null);
    setReviewQuery("");
    setVisibleDocCount(50);
    try {
      const result = await extractFromUrl(url.trim());
      const makeDoc = (page: { url: string; title: string; markdown: string; assets?: PageDoc["assets"] }): PageDoc => ({
        url: page.url,
        title: page.title,
        markdown: page.markdown,
        translated: "",
        status: "done",
        assets: page.assets ?? [],
        isDynamic: Boolean(page.assets?.length),
      });
      const crawl = result.sourceType === "HTML"
          ? await crawlSameOrigin(url.trim(), ({ visited, queued, currentUrl }) => {
            setProgressText(`Crawl ${visited} ခု · queue ${queued} · ${currentUrl.replace(/^https?:\/\//, "")}`);
          }, result.initialHtml, (page, { visited, queued }) => {
            const nextDoc = makeDoc(page);
            setContent((previous) => previous ?? result);
            setDocs((previous) => {
              if (previous.some((doc) => doc.url === nextDoc.url)) return previous;
              return [...previous, nextDoc];
            });
            setProgressText(`Crawl ${visited} ခု · queue ${queued} · ${page.url.replace(/^https?:\/\//, "")}`);
          })
        : null;
      const crawledDocs = crawl?.pages.map(makeDoc) ?? [{
        url: result.sourceUrl ?? url.trim(),
        title: result.title,
        markdown: result.markdown || result.text,
        translated: "",
        status: "done" as const,
        assets: [],
      }];
      const failedDocs = crawl?.failures.map((failure) => ({
        url: failure.url,
        title: failure.url,
        markdown: "",
        translated: "",
        status: "error" as const,
        error: failure.error,
      })) ?? [];
      setContent({
        ...result,
        links: crawl?.pages.flatMap((page) => page.links) ?? result.links,
      });
      setDocs([...crawledDocs, ...failedDocs]);
      setToast(
        crawl
          ? `Domain crawl ပြီးပါပြီ — ${crawledDocs.length} pages ဖတ်ပြီး ${failedDocs.length} ခု မအောင်မြင်ပါ`
          : "Extract ပြီးပါပြီ — Review tab ကို စစ်ကြည့်ပါ",
      );
    } catch (extractError) {
      setError(friendlyError(extractError));
    } finally {
      setIsExtracting(false);
      setProgressText("");
    }
  };

  const updateDoc = (index: number, patch: Partial<PageDoc>) =>
    setDocs((prev) => prev.map((doc, i) => (i === index ? { ...doc, ...patch } : doc)));

  const toggleUrls = (urls: string[]) =>
    setArchiveSelectedUrls((current) => {
      const allOn = urls.length > 0 && urls.every((u) => current.includes(u));
      return allOn ? current.filter((u) => !urls.includes(u)) : Array.from(new Set([...current, ...urls]));
    });

  const checkDuplicates = () => {
    setDupOnly((v) => !v);
    setVisibleDocCount(50);
    setToast(
      dupMap.size
        ? `Duplicate ${dupMap.size} ခု တွေ့ပါပြီ (URL တူ / အကြောင်းအရာ တူ)`
        : "Duplicate မတွေ့ပါ",
    );
  };

  const removeDuplicates = () => {
    if (dupMap.size === 0) {
      setToast("ဖယ်ရန် duplicate မရှိပါ");
      return;
    }
    const n = dupMap.size;
    setDocs((prev) => prev.filter((doc) => !dupMap.has(doc.url)));
    setArchiveSelectedUrls((prev) => prev.filter((u) => !dupMap.has(u)));
    setDupOnly(false);
    setToast(`Duplicate ${n} ခုကို list ထဲက ဖယ်ထုတ်လိုက်ပါပြီ`);
  };

  const selectNonDuplicates = () => {
    setArchiveSelectedUrls(docs.filter((d) => d.status !== "error" && !dupMap.has(d.url)).map((d) => d.url));
  };

  const ensureV2Folder = async () => {
    if (v2FolderUri) return v2FolderUri;
    const folder = await requestExportFolder();
    setV2FolderUri(folder);
    return folder;
  };

  const saveV2Reports = async (result: V2CrawlResult, selected: SupportedFileCandidate[] = [], exported: SupportedFileCandidate[] = [], failures: string[] = []) => {
    const folder = await ensureV2Folder();
    const reports = buildV2Reports(result);
    const finalReport = buildV2Report(result, selected, exported, failures);
    await writeExportFolder([
      { name: "Crawl-History.md", content: reports.crawlHistory, mimeType: "text/markdown" },
      { name: "Found-urls.md", content: reports.foundUrls, mimeType: "text/markdown" },
      { name: "Sitemap.md", content: reports.sitemap, mimeType: "text/markdown" },
      { name: "Report.md", content: finalReport, mimeType: "text/markdown" },
    ], folder);
  };

  const runV2Discovery = async () => {
    if (!isValidUrl || v2Busy) return;
    v2CancelRef.current = false;
    setV2Busy(true);
    setV2Crawling(true);
    setV2Progress("robots.txt နှင့် crawl policy စစ်နေပါသည်...");
    setError(null);
    setV2Result(null);
    setV2Files([]);
    setV2SelectedUrls([]);
    try {
      const result = await crawlForSupportedFiles(url.trim(), setV2Progress, {
        maxPages: 500,
        requestDelayMs: 900,
        maxRequestsPerHost: 650,
        respectRobots: true,
      }, () => v2CancelRef.current);
      const inspected: SupportedFileCandidate[] = [];
      const directExtensionRe = new RegExp(`\\.(${SUPPORTED_EXTENSIONS.join("|")})(?:$|[?#])`, "i");
      const ambiguousAll = result.files.filter((file) => file.extension === "unknown" || file.source === "scripted-output" || !directExtensionRe.test(file.url));
      // Same signed file, different volatile params: inspect once.
      const deduped = Array.from(new Map(ambiguousAll.map((file) => [candidateKey(file.url), file])).values());
      // Phase 1.3: cap inspection work on big category crawls. Anything
      // past the cap stays visible as UNKNOWN instead of being dropped.
      const MAX_INSPECT = 60;
      const ambiguous = deduped.slice(0, MAX_INSPECT);
      const uninspected = deduped.slice(MAX_INSPECT);
      const direct = result.files.filter((file) => !deduped.includes(file));
      inspected.push(...direct, ...uninspected);
      for (let index = 0; index < ambiguous.length; index += 2) {
        if (v2CancelRef.current) break;
        const pair = ambiguous.slice(index, index + 2);
        const resolved = await Promise.all(pair.map(async (file): Promise<SupportedFileCandidate> => {
          // 1) Server inspection (when the deployed server is current).
          try {
            const meta = await inspectResourceMutation.mutateAsync({ url: file.url });
            const type = meta.contentType.toLowerCase();
            // CAD/BIM files are often application/octet-stream; the
            // Content-Disposition filename (meta.fileName / extensionHint)
            // is what identifies them as .dwg/.rfa/etc.
            const ext = meta.extensionHint
              ?? (meta.fileName ? extensionFrom(meta.fileName) : undefined)
              ?? extensionFrom(meta.finalUrl, type);
            if (ext && !(/^(image\/|text\/html|application\/xhtml)/i.test(type) && !/dwg|dxf/.test(type))) {
              return { ...file, extension: ext, fileName: meta.fileName ?? file.fileName, finalUrl: meta.finalUrl, statusCode: meta.status, contentType: meta.contentType, redirectChain: meta.redirectChain, source: meta.redirectChain.length > 1 ? "redirect" : file.source };
            }
            // Older server code returns no fileName/extensionHint for
            // octet-stream files; fall through to client inspection
            // instead of dropping the candidate (Phase 1.2).
          } catch {
            // Server unreachable: fall through to client inspection.
          }
          // 2) Client-side HEAD / 1-byte Range inspection.
          const clientMeta = await inspectCandidateClientSide(file.url).catch(() => null);
          // 3) Still unresolved: keep it visible/selectable as UNKNOWN
          // (exports as .bin) rather than silently losing the file.
          return resolveInspectedCandidate(file, clientMeta);
        }));
        inspected.push(...resolved);
        setV2Progress(`Resource ${Math.min(index + 2, ambiguous.length)}/${ambiguous.length} စစ်ပြီးပါပြီ`);
      }
      const unique = Array.from(new Map(inspected.map((file) => [`${candidateKey(file.finalUrl || file.url)}|${file.extension}`, file])).values());
      const filteredResult: V2CrawlResult = { ...result, files: unique };
      setV2Result(filteredResult);
      setV2Files(unique);
      setContent({ title: "MM Extract v2 Discovery", text: `${result.crawledPages.length} pages ကို စစ်ပြီး supported files ${unique.length} ခု တွေ့ပါပြီ။`, headings: ["Crawl reports", "Supported files", "Export"], statusLabel: "v2 discovery complete", sourceType: "TEXT" });
      try {
        await saveV2Reports(filteredResult);
        setToast(v2CancelRef.current ? "Crawl ကို ရပ်လိုက်ပါပြီ — ရှာတွေ့ထားသော supported files များကိုသာ ပြထားပါသည်" : "Crawl-History.md · Found-urls.md · Sitemap.md · Report.md ကို MM Extract Export folder ထဲသိမ်းပြီးပါပြီ");
      } catch (reportError) {
        setToast(`Discovery ပြီးပါပြီ၊ report သိမ်းရန် folder permission လိုပါသည် — ${reportError instanceof Error ? reportError.message : "ပြန်ကြိုးစားပါ"}`);
      }
    } catch (discoveryError) {
      setError(friendlyError(discoveryError));
    } finally {
      setV2Crawling(false);
      setV2Busy(false);
      setV2Progress("");
    }
  };

  const stopV2Discovery = () => {
    if (!v2Crawling) return;
    v2CancelRef.current = true;
    setV2Progress("ရပ်နေပါသည်...");
  };

  const toggleV2File = (url: string) => setV2SelectedUrls((current) => current.includes(url) ? current.filter((item) => item !== url) : [...current, url]);

  const exportV2Files = async () => {
    if (!v2Result || v2SelectedUrls.length === 0 || v2Busy) return;
    setV2Busy(true);
    const selected = v2Files.filter((file) => v2SelectedUrls.includes(file.url));
    const exported: SupportedFileCandidate[] = [];
    const failures: string[] = [];
    try {
      const folder = await ensureV2Folder();
      for (let index = 0; index < selected.length; index += 1) {
        const file = selected[index];
        setV2Progress(`File ${index + 1}/${selected.length} download လုပ်နေပါသည်`);
        try {
          const target = `${LegacyFileSystem.cacheDirectory}mmextract-v2-${Date.now()}-${index}`;
          const downloaded = await LegacyFileSystem.downloadAsync(file.finalUrl || file.url, target, { headers: BROWSER_COMPATIBLE_HEADERS });
          const base64 = await LegacyFileSystem.readAsStringAsync(downloaded.uri, { encoding: LegacyFileSystem.EncodingType.Base64 });
          // Preserve the original filename when inspection found one
          // (e.g. "Furniture - Sofa - v2011.rfa"); index prefix avoids
          // collisions between same-named files.
          const originalName = file.fileName?.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim();
          const filename = originalName
            ? `${String(index + 1).padStart(3, "0")}-${originalName.slice(0, 120)}`
            : `${String(index + 1).padStart(3, "0")}-${(file.title || file.extension).replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 70)}.${file.extension === "unknown" ? "bin" : file.extension}`;
          const mimeType = file.contentType && file.contentType !== "application/octet-stream"
            ? file.contentType
            : MIME_BY_EXTENSION[file.extension] ?? "application/octet-stream";
          await writeExportFolder([{ name: filename, data: { base64 }, mimeType }], folder);
          await LegacyFileSystem.deleteAsync(downloaded.uri, { idempotent: true });
          exported.push(file);
        } catch (error) {
          failures.push(`${file.url} — ${error instanceof Error ? error.message : String(error)}`);
        }
      }
      await saveV2Reports(v2Result, selected, exported, failures);
      setExported(exported.length > 0);
      setToast(`ရွေးထားသော ${selected.length} ခုအနက် ${exported.length} ခုကို MM Extract Export folder ထဲသိမ်းပြီး Report.md update လုပ်ပြီးပါပြီ`);
    } catch (exportError) {
      setToast(`v2 export မအောင်မြင်ပါ — ${exportError instanceof Error ? exportError.message : "ပြန်ကြိုးစားပါ"}`);
    } finally {
      setV2Busy(false);
      setV2Progress("");
    }
  };

  const downloadAsset = async (assetUrl: string): Promise<{ base64: string } | null> => {
    try {
      const target = `${LegacyFileSystem.cacheDirectory}mmextract-${Date.now()}-${Math.random().toString(16).slice(2)}.bin`;
      const result = await LegacyFileSystem.downloadAsync(assetUrl, target);
      const base64 = await LegacyFileSystem.readAsStringAsync(result.uri, { encoding: LegacyFileSystem.EncodingType.Base64 });
      await LegacyFileSystem.deleteAsync(result.uri, { idempotent: true });
      return { base64 };
    } catch {
      return null;
    }
  };

  const buildZipEntries = async (list: PageDoc[], root = "", assetCache = new Map<string, { base64: string } | null>()) => {
    const entries: { name: string; content?: string; data?: { base64: string } }[] = [];
    const failedAssets: string[] = [];
    const assetRequests = list.flatMap((doc, index) => (doc.assets ?? []).map((asset) => ({
      doc,
      pageName: fileNameFor(doc.url, index + 1),
      asset,
    })));
    const uniqueAssetUrls = Array.from(new Set(assetRequests.map(({ asset }) => asset.url)));
    let completedAssets = 0;
    for (let start = 0; start < uniqueAssetUrls.length; start += 6) {
      await Promise.all(uniqueAssetUrls.slice(start, start + 6).map(async (assetUrl) => {
        if (!assetCache.has(assetUrl)) assetCache.set(assetUrl, await downloadAsset(assetUrl));
        completedAssets += 1;
        setProgressText(`Asset ${completedAssets}/${uniqueAssetUrls.length}`);
      }));
    }
    for (const [index, doc] of list.entries()) {
      const pageName = fileNameFor(doc.url, index + 1);
      entries.push({ name: `${root}${pageName}`, content: composeMarkdown(doc) });
      for (const asset of doc.assets ?? []) {
        const safe = asset.name || `asset-${Date.now()}`;
        const data = assetCache.get(asset.url) ?? null;
        if (data) entries.push({ name: `${root}assets/${pageName.replace(/\.md$/, "")}/${safe}`, data });
        else failedAssets.push(`${doc.url} -> ${asset.url}`);
      }
    }
    return { entries, failedAssets };
  };

  const exportTopics = async (topicNames: string[], fileName: string) => {
    if (isExporting) return;
    const picked = topics.filter((t) => topicNames.includes(t.topic));
    const selected = picked.flatMap((t) => t.docs.filter((d) => d.status !== "error" && !dupMap.has(d.url)));
    if (selected.length === 0) {
      setToast("Export လုပ်ရန် Topic/Chapter အနည်းဆုံးတစ်ခု ရွေးချယ်ပါ");
      return;
    }
    setIsExporting(true);
    setExported(false);
    setProgressText("ZIP export စတင်နေပါပြီ...");
    setToast(`Topic ${picked.length} ခု · page ${selected.length} ခု · asset ${selected.reduce((n, d) => n + (d.assets?.length ?? 0), 0)} ခုကို ပြင်ဆင်နေပါသည်`);
    try {
      const allEntries: { name: string; content?: string; data?: { base64: string } }[] = [];
      const failedAssets: string[] = [];
      const assetCache = new Map<string, { base64: string } | null>();
      const selectedSet = new Set(selected);
      for (const topic of picked) {
        const result = await buildZipEntries(topic.docs.filter((d) => selectedSet.has(d)), `${topic.topic}/`, assetCache);
        allEntries.push(...result.entries);
        failedAssets.push(...result.failedAssets);
      }
      setProgressText("ZIP archive တည်ဆောက်နေပါသည်...");
      const manifest = ["# MM Extract Topic/Chapter export", "", `- Topics: ${picked.length}`, `- Pages: ${selected.length}`, `- Dynamic assets: ${selected.reduce((n, d) => n + (d.assets?.length ?? 0), 0)}`, "", "## Selected topics", ...picked.map((t) => `- ${t.topic}: ${t.docs.length} pages`), ...(failedAssets.length ? ["", "## Assets not downloaded", ...failedAssets.map((x) => `- ${x}`)] : [])].join("\n");
      const uri = await writeZip(fileName, [{ name: "000-manifest.md", content: manifest }, ...allEntries]);
      await shareFile(uri, fileName, "application/zip");
      setExported(true);
      setToast(`${picked.length} Topic/Chapter · ${selected.length} page · asset ${selected.reduce((n, d) => n + (d.assets?.length ?? 0), 0)} ခု ZIP ပြင်ဆင်ပြီးပါပြီ`);
    } catch (exportError) {
      setToast(`ZIP export မအောင်မြင်ပါ — ${exportError instanceof Error ? exportError.message : "ပြန်ကြိုးစားပါ"}`);
    } finally {
      setIsExporting(false);
      setProgressText("");
    }
  };

  const shareDocs = async (list: PageDoc[], fileName: string, label: string) => {
    const failed = docs.filter((doc) => doc.status === "error");
    const built = await buildZipEntries(list);
    const manifest = ["# MM Extract crawl manifest", "", `- Source: ${url.trim()}`, `- Crawled pages: ${list.length}`, `- Failed pages: ${failed.length}`, `- Dynamic assets: ${list.reduce((n, d) => n + (d.assets?.length ?? 0), 0)}`, "", "## Files", ...list.map((doc, index) => `- ${fileNameFor(doc.url, index + 1)} — ${doc.title}`), ...(built.failedAssets.length ? ["", "## Assets not downloaded", ...built.failedAssets.map((x) => `- ${x}`)] : [])].join("\n");
    try {
      const uri = await writeZip(fileName, [{ name: "000-manifest.md", content: manifest }, ...built.entries]);
      await shareFile(uri, label, "application/zip");
      setExported(true);
      setToast(`ZIP ဖိုင် ပြင်ဆင်ပြီးပါပြီ (${list.length} page + asset manifest)`);
    } catch (exportError) {
      setToast(`ZIP export မအောင်မြင်ပါ — ${exportError instanceof Error ? exportError.message : "ပြန်ကြိုးစားပါ"}`);
    }
  };

  const handleExport = async () => {
    if (!content) return;
    const done = docs.filter((doc) => doc.status !== "error" && doc.markdown);
    if (done.length === 0) {
      setToast("Export လုပ်ရန် content မတွေ့ပါ");
      return;
    }
    await shareDocs(done, "MM-Extract-all.zip", "MM Extract (.zip)");
  };

  const renderDocRow = (doc: PageDoc) => {
    const index = docs.indexOf(doc);
    const selected = archiveSelectedUrls.includes(doc.url);
    const original = dupMap.get(doc.url);
    const originalIndex = original ? docs.findIndex((d) => d.url === original) : -1;
    return (
      <Pressable
        key={`${doc.url}-${index}`}
        onPress={() => toggleUrls([doc.url])}
        style={({ pressed }) => [styles.relatedRow, selected && { backgroundColor: palette.blueSoft }, pressed && styles.pressed]}
      >
        <Ionicons name={selected ? "checkbox" : "square-outline"} size={26} color={selected ? palette.blue : palette.mutedDark} />
        <View
          style={[
            styles.relatedDot,
            doc.status === "done" && { backgroundColor: palette.green },
            doc.status === "error" && { backgroundColor: palette.red },
            doc.status === "working" && { backgroundColor: palette.yellow },
          ]}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.relatedIndex}>{String(index + 1).padStart(3, "0")}</Text>
          <Text style={styles.relatedText} numberOfLines={2}>{index === 0 ? `Main · ${doc.title}` : doc.title}</Text>
          <Text style={styles.relatedUrl} numberOfLines={1}>{doc.url}</Text>
          <Text style={styles.relatedStatus}>{doc.status === "error" ? "မအောင်မြင်" : doc.assets?.length ? `dynamic assets ${doc.assets.length} ခု` : "ဖတ်ပြီး"}</Text>
          {original ? <Text style={[styles.relatedStatus, { color: palette.red }]}>Duplicate · #{String(originalIndex + 1).padStart(3, "0")} နဲ့ တူသည်</Text> : null}
          {doc.status === "error" ? <Text style={styles.tabBodyMeta}>{doc.error}</Text> : null}
        </View>
        {doc.status !== "error" ? (
          <Pressable
            onPress={() => shareDocs([doc], `${fileNameFor(doc.url, index + 1).replace(/\.md$/, "")}.zip`, doc.title)}
            hitSlop={12}
          >
            <Ionicons name="share-outline" size={22} color={palette.blue} />
          </Pressable>
        ) : null}
      </Pressable>
    );
  };

  const renderTabContent = () => {
    if (!content) return null;
    if (v2Result) {
      const allSelected = v2Files.length > 0 && v2Files.every((file) => v2SelectedUrls.includes(file.url));
      return (
        <View style={styles.tabBody}>
          <Text style={styles.tabBodyTitle}>MM-Extract v2 · Supported files (CAD/BIM + documents)</Text>
          <Text style={styles.tabBodyMeta}>{v2Result.crawledPages.length} pages · {v2Files.length} downloadable resources · same-domain + allowlisted file hosts</Text>
          <View style={styles.deckSummaryCard}>
            <Text style={styles.deckSummaryTitle}>Crawl reports</Text>
            <Text style={styles.deckSummaryText}>Crawl-History.md, Found-urls.md, Sitemap.md နှင့် Report.md ကို MM Extract Export folder ထဲမှာ ထည့်ပေးပါမယ်။ Robots policy, request delay, redirect chain နှင့် failure status တွေကို မှတ်တမ်းတင်ထားပါမယ်။</Text>
            <View style={styles.reviewStatsRow}><Text style={styles.reviewStatsText}>DWG/DXF/RFA/RVT/IFC</Text><Text style={styles.reviewStatsText}>PDF/ZIP/RAR/7Z/EPUB</Text><Text style={styles.reviewStatsText}>PPTX/DOCX/XLSX</Text></View>
          </View>
          <View style={styles.deckActionRow}>
            <Pressable onPress={() => setV2SelectedUrls(allSelected ? [] : v2Files.map((file) => file.url))} style={({ pressed }) => [styles.deckActionButton, pressed && styles.pressed]}><Text style={styles.deckActionText}>{allSelected ? "အားလုံးဖယ်မယ်" : "အားလုံးရွေးမယ်"}</Text></Pressable>
            <Pressable onPress={() => saveV2Reports(v2Result)} style={({ pressed }) => [styles.deckActionButton, pressed && styles.pressed]}><Text style={styles.deckActionText}>Reports သိမ်းမယ်</Text></Pressable>
          </View>
          <View style={styles.relatedList}>
            {v2Files.map((file, index) => {
              const selected = v2SelectedUrls.includes(file.url);
              return <Pressable key={`${file.url}-${index}`} onPress={() => toggleV2File(file.url)} style={({ pressed }) => [styles.relatedRow, selected && { backgroundColor: palette.blueSoft }, pressed && styles.pressed]}>
                <Ionicons name={selected ? "checkbox" : "square-outline"} size={26} color={selected ? palette.blue : palette.mutedDark} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.relatedIndex}>{String(index + 1).padStart(3, "0")} · {file.extension === "unknown" ? "UNKNOWN" : `.${file.extension.toUpperCase()}`}</Text>
                  <Text style={styles.relatedText} numberOfLines={2}>{file.fileName || file.title || file.url}</Text>
                  <Text style={styles.relatedUrl} numberOfLines={1}>{file.finalUrl || file.url}</Text>
                  <Text style={styles.relatedStatus}>{file.contentType || "content type unknown"} · {file.statusCode ? `HTTP ${file.statusCode}` : "not inspected"}{(file.redirectChain?.length ?? 0) > 1 ? " · redirected" : ""}</Text>
                </View>
              </Pressable>;
            })}
          </View>
          <Pressable disabled={v2Busy || v2SelectedUrls.length === 0} onPress={exportV2Files} style={({ pressed }) => [styles.deckExportButton, (v2Busy || v2SelectedUrls.length === 0) && styles.disabledButton, pressed && styles.pressed]}>
            {v2Busy ? <ActivityIndicator size="small" color={palette.paper} /> : <Ionicons name="download-outline" size={18} color={palette.paper} />}
            <Text style={styles.deckExportText}>{v2Busy ? v2Progress || "Export ပြင်ဆင်နေပါသည်..." : `ရွေးထားသော ${v2SelectedUrls.length} files ကို Export ထုတ်မယ်`}</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={styles.tabBody}>
        <Text style={styles.tabBodyTitle}>Topics / Chapters</Text>
        <Text style={styles.tabBodyMeta}>{docs.length > 1 ? `${docs.length} pages ကို content အလိုက် ခွဲထားပါပြီ` : "ရွေးချယ်ရန် page တစ်ခုတည်းရှိပါသည်"}</Text>
        <View style={styles.reviewModeRow}>
          {(["archive", "topics"] as ReviewMode[]).map((mode) => (
            <Pressable key={mode} onPress={() => setReviewMode(mode)} style={[styles.reviewModeButton, reviewMode === mode && styles.reviewModeButtonActive]}>
              <Text style={[styles.reviewModeText, reviewMode === mode && styles.reviewModeTextActive]}>{mode === "archive" ? "Full Archive" : "Topics / Chapters"}</Text>
            </Pressable>
          ))}
        </View>
        {reviewMode === "archive" ? (
          <>
            <View style={styles.reviewStatsRow}><Text style={styles.reviewStatsText}>{docs.length} pages</Text><Text style={styles.reviewStatsText}>ရွေးထား {selectedArchiveDocs.length}</Text><Text style={styles.reviewStatsText}>Duplicate {dupMap.size}</Text></View>
            <TextInput value={reviewQuery} onChangeText={(value) => { setReviewQuery(value); setVisibleDocCount(50); }} placeholder="Title, URL သို့မဟုတ် status ဖြင့် ရှာပါ" placeholderTextColor="#9A9EAC" autoCapitalize="none" autoCorrect={false} style={styles.reviewSearchInput} />
            <View style={styles.deckActionRow}>
              <Pressable onPress={checkDuplicates} style={({ pressed }) => [styles.deckActionButton, dupOnly && { backgroundColor: palette.yellowSoft }, pressed && styles.pressed]}><Text style={styles.deckActionText}>{dupOnly ? "Page အားလုံးပြမယ်" : `Duplicate စစ်မယ် (${dupMap.size})`}</Text></Pressable>
              <Pressable onPress={() => setArchiveSelectedUrls(visibleDocs.map((doc) => doc.url))} style={({ pressed }) => [styles.deckActionButton, pressed && styles.pressed]}><Text style={styles.deckActionText}>ပြထားသမျှ ရွေးမယ်</Text></Pressable>
              <Pressable onPress={() => setArchiveSelectedUrls([])} style={({ pressed }) => [styles.deckClearButton, pressed && styles.pressed]}><Text style={styles.deckClearText}>ဖယ်မယ်</Text></Pressable>
            </View>
            <View style={styles.relatedList}>{visibleDocs.slice(0, visibleDocCount).map(renderDocRow)}</View>
            {visibleDocs.length > visibleDocCount ? <Pressable onPress={() => setVisibleDocCount((count) => count + 50)} style={({ pressed }) => [styles.showMoreButton, pressed && styles.pressed]}><Text style={styles.showMoreText}>နောက်ထပ် 50 pages ပြမယ်</Text></Pressable> : null}
          </>
        ) : (
          <>
            <View style={styles.deckSummaryCard}><Text style={styles.deckSummaryTitle}>Topic / Chapter အလိုက် ZIP Export</Text><Text style={styles.deckSummaryText}>အကြောင်းအရာအလိုက် ခွဲထားသော Topic/Chapter တစ်ခုချင်း သို့မဟုတ် အများကို ရွေးပါ။ Markdown နှင့် သက်ဆိုင်ရာ Diagram, Workflow Image, Media assets တွေကို folder အလိုက် ZIP တစ်ခုထဲ ပေါင်းထုတ်ပေးပါမယ်။</Text><View style={styles.reviewStatsRow}><Text style={styles.reviewStatsText}>Topic {topics.length} ခု</Text><Text style={styles.reviewStatsText}>ရွေးထား {selectedArchiveDocs.length} pages</Text></View></View>
            <View style={styles.deckActionRow}><Pressable onPress={() => toggleUrls(topics.flatMap((t) => t.docs.filter((d) => !dupMap.has(d.url)).map((d) => d.url)))} style={({ pressed }) => [styles.deckActionButton, pressed && styles.pressed]}><Text style={styles.deckActionText}>Topic အားလုံး ရွေး / ဖယ်</Text></Pressable></View>
            <Pressable disabled={isExporting || selectedArchiveDocs.length === 0} onPress={() => exportTopics(topics.filter((t) => t.docs.some((d) => archiveSelectedUrls.includes(d.url))).map((t) => t.topic), "MM-Extract-topics.zip")} style={({ pressed }) => [styles.deckExportButton, (isExporting || selectedArchiveDocs.length === 0) && styles.disabledButton, pressed && styles.pressed]}>{isExporting ? <ActivityIndicator size="small" color={palette.paper} /> : <Ionicons name="download-outline" size={18} color={palette.paper} />}<Text style={styles.deckExportText}>{isExporting ? progressText || "ZIP ပြင်ဆင်နေပါသည်..." : "ရွေးထားသော Topic/Chapter များကို ZIP ထုတ်မယ်"}</Text></Pressable>
            <View style={styles.relatedList}>{topics.map((t) => { const urls = t.docs.filter((d) => !dupMap.has(d.url)).map((d) => d.url); const allOn = urls.length > 0 && urls.every((u) => archiveSelectedUrls.includes(u)); const open = expandedTopics.includes(t.topic); return <View key={t.topic} style={{ borderBottomWidth: 1, borderBottomColor: "#EFF0F3", paddingVertical: 10 }}><Pressable onPress={() => toggleUrls(urls)} style={({ pressed }) => [{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, borderRadius: 14, paddingHorizontal: 14, backgroundColor: allOn ? palette.blueSoft : "#F7F7F9" }, pressed && styles.pressed]}><Ionicons name={allOn ? "checkbox" : "square-outline"} size={26} color={allOn ? palette.blue : palette.mutedDark} /><View style={{ flex: 1 }}><Text style={styles.relatedText}>{t.topic}</Text><Text style={styles.relatedStatus}>{t.docs.length} pages · dynamic assets {t.docs.reduce((n, d) => n + (d.assets?.length ?? 0), 0)}</Text></View><Pressable onPress={() => setExpandedTopics((cur) => open ? cur.filter((x) => x !== t.topic) : [...cur, t.topic])}><Ionicons name={open ? "chevron-up" : "chevron-down"} size={26} color={palette.mutedDark} /></Pressable></Pressable>{open ? <View>{t.docs.map(renderDocRow)}</View> : null}</View>; })}</View>
          </>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>MM</Text>
            </View>
            <View>
              <Text style={styles.brandName}>MYANMAR CHAPTERS</Text>
              <Text style={styles.brandSubline}>SUPPORTED FILE DISCOVERY</Text>
            </View>
          </View>
          <View style={styles.readyPill}>
            <View style={styles.readyDot} />
            <Text style={styles.readyText}>{isExtracting ? "WORKING" : "READY"}</Text>
          </View>
        </View>

        <Stepper activeStep={content ? (exported ? 3 : 2) : 1} />

        <View style={styles.heroSection}>
          <View style={styles.heroCopy}>
            <Text style={styles.sectionKicker}>01 / SOURCE</Text>
            <Text style={styles.heroTitle}>Website URL ကို{`\n`}ထည့်ပြီး စတင်ပါ</Text>
            <Text style={styles.heroDescription}>
              ပေးထားတဲ့ URL ရဲ့ same-domain pages တွေကို စစ်ဆေးပြီး သတ်မှတ်ထားတဲ့ supported file extensions တွေကိုပဲ ရှာဖွေ၊ ရွေးချယ်ပြီး export လုပ်ပေးမယ်။
            </Text>
          </View>
          <PaperBadge />
        </View>

        <View style={styles.sourceCard}>
          <Text style={styles.fieldLabel}>DOCUMENTATION URL</Text>
          <TextInput
            value={url}
            onChangeText={(value) => {
              setUrl(value);
              setUrlTouched(false);
              setError(null);
            }}
            onBlur={() => setUrlTouched(true)}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder="https://your-docs.com"
            placeholderTextColor="#A5A8B9"
            style={styles.urlInput}
          />
          {urlTouched && !isValidUrl ? (
            <Text style={styles.inputHint}>URL သည် https:// ဖြင့် စရပါမည်</Text>
          ) : null}
          <View style={styles.sourceActionRow}>
            <View style={styles.sourceMeta}>
              <View style={styles.linkIconBox}>
                <Ionicons name="return-down-forward" size={20} color={palette.blue} />
              </View>
              <View style={styles.sourceMetaCopy}>
                <Text style={styles.sourceDomain} numberOfLines={1}>
                  {url.replace(/^https?:\/\//, "").replace(/\/$/, "") || "documentation URL"}
                </Text>
                <Text style={styles.sourceHint}>same-domain supported files တွေကိုပဲ စစ်မယ်</Text>
              </View>
            </View>
            <Pressable
              disabled={isExtracting || (v2Busy && !v2Crawling)}
              onPress={() => v2Crawling ? stopV2Discovery() : runV2Discovery()}
              style={({ pressed }) => [styles.extractButton, pressed && styles.pressed, (isExtracting || (v2Busy && !v2Crawling)) && styles.disabledButton]}
            >
              {v2Crawling ? <ActivityIndicator size="small" color={palette.paper} /> : null}
              <Text style={styles.extractButtonText}>{v2Crawling ? "Stop Crawl" : v2Busy ? "Export in progress" : "Get Supported Files"}</Text>
              {!v2Busy ? <Ionicons name="arrow-up-right-box" size={20} color={palette.paper} /> : null}
            </Pressable>
          </View>
        </View>

        {error ? <ErrorAlert error={error} onRetry={() => runExtraction()} /> : null}

        {!content && !error ? (
          <View style={styles.knownFixCard}>
            <View style={styles.knownFixIcon}>
              <Ionicons name="shield-checkmark-outline" size={21} color={palette.blue} />
            </View>
            <View style={styles.knownFixCopy}>
              <Text style={styles.knownFixTitle}>Link extract error ကို ကာကွယ်ထားပါသည်</Text>
              <Text style={styles.knownFixText}>
                Server က HTML login/error page ပြန်လာရင် content type ကို အရင်စစ်ပြီး အကြောင်းရင်းကို တိတိကျကျ ပြပေးမယ်။
              </Text>
            </View>
          </View>
        ) : null}

        {error ? (
          <Pressable onPress={() => runExtraction(true)} style={({ pressed }) => [styles.sampleButton, pressed && styles.pressed]}>
            <Ionicons name="flask-outline" size={18} color={palette.blue} />
            <Text style={styles.sampleButtonText}>Sample content နဲ့ Review ဆက်ကြည့်မယ်</Text>
          </Pressable>
        ) : null}

        {content ? (
          <View style={styles.reviewSection}>
            <View style={styles.reviewHeadingRow}>
              <View>
                <Text style={styles.sectionKicker}>02 / REVIEW</Text>
                <Text style={styles.reviewTitle}>Extracted content</Text>
              </View>
              <View style={styles.typePill}>
                <View style={styles.typeDot} />
                <Text style={styles.typePillText}>{content.sourceType}</Text>
              </View>
            </View>

            <View style={styles.contentCard}>
              <View style={styles.contentTopRow}>
                <View style={styles.contentIcon}>
                  <Ionicons name="document-text-outline" size={22} color={palette.blue} />
                </View>
                <View style={styles.contentTopCopy}>
                  <Text style={styles.contentTitle} numberOfLines={2}>{content.title}</Text>
                  <Text style={styles.contentStatus}>{content.statusLabel}</Text>
                </View>
              </View>
              <Text style={styles.contentText}>{content.text}</Text>
            </View>

<View style={styles.tabBar}><View style={[styles.resultTab, styles.resultTabActive]}><Text style={[styles.resultTabIndex, styles.resultTabIndexActive]}>01</Text><Text style={[styles.resultTabLabel, styles.resultTabLabelActive]}>Related pages & Topics</Text></View></View>

            <View style={styles.resultCard}>{renderTabContent()}</View>

            <View style={styles.exportRow}>
              <View>
                <Text style={styles.sectionKicker}>03 / EXPORT</Text>
                <Text style={styles.exportTitle}>{exported ? "Ready to share" : "Topic/Chapter ZIP အတွက် အဆင်သင့်"}</Text>
              </View>
              <Pressable onPress={handleExport} style={({ pressed }) => [styles.exportButton, pressed && styles.pressed, exported && styles.exportedButton]}>
                <Ionicons name={exported ? "checkmark" : "download-outline"} size={19} color={exported ? palette.green : palette.ink} />
                <Text style={[styles.exportButtonText, exported && styles.exportedButtonText]}>{exported ? "Exported" : "Export"}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {toast ? (
          <View style={styles.toast}>
            <Ionicons name="checkmark-circle" size={18} color={palette.green} />
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        ) : null}

        <View style={styles.footerRule} />
        <Text style={styles.footerText}>MM EXTRACT · URL response ကို နားလည်လွယ်အောင် ပြန်စီစဉ်ပေးသည်</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.canvas },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12, flexShrink: 1 },
  logoBox: { width: 54, height: 54, borderRadius: 15, backgroundColor: "#0B234A", alignItems: "center", justifyContent: "center" },
  logoText: { color: palette.yellow, fontSize: 19, fontWeight: "900", letterSpacing: -1 },
  brandName: { color: "#8D9BC6", fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  brandSubline: { color: "#BFC1CE", fontSize: 12, fontWeight: "700", letterSpacing: 1.2, marginTop: 4 },
  readyPill: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: palette.paper, borderRadius: 24, paddingHorizontal: 15, paddingVertical: 12, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  readyDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.green },
  readyText: { color: "#6A6E7B", fontSize: 12, fontWeight: "800", letterSpacing: 1.1 },
  stepper: { flexDirection: "row", alignItems: "center", marginTop: 28, marginBottom: 35 },
  stepItem: { flexDirection: "row", alignItems: "center", flex: 1 },
  stepCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center" },
  stepCircleActive: { backgroundColor: palette.blue },
  stepNumber: { color: "#9EA1B0", fontSize: 14, fontWeight: "800" },
  stepNumberActive: { color: palette.paper },
  stepLabel: { color: "#9497A8", fontSize: 15, fontWeight: "700", marginLeft: 10 },
  stepLabelActive: { color: "#EFF1F8" },
  stepLine: { height: 1, backgroundColor: "#888B96", flex: 1, marginHorizontal: 10 },
  stepLineActive: { backgroundColor: palette.blue },
  heroSection: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 },
  heroCopy: { flex: 1, paddingRight: 12 },
  sectionKicker: { color: palette.blue, fontSize: 13, fontWeight: "900", letterSpacing: 2.8, marginBottom: 14 },
  heroTitle: { color: "#F1F2F8", fontSize: 28, lineHeight: 38, fontWeight: "900", letterSpacing: -0.5 },
  heroDescription: { color: "#9C9EAC", fontSize: 15, lineHeight: 24, marginTop: 18, maxWidth: 620 },
  badgeWrap: { width: 108, height: 165, alignItems: "center", justifyContent: "center", marginTop: 8 },
  paperBadge: { width: 96, height: 138, borderRadius: 25, backgroundColor: palette.yellowSoft, borderWidth: 1, borderColor: "#F7D984", transform: [{ rotate: "5deg" }], alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 4 },
  badgeKicker: { color: "#7E641D", fontSize: 11, fontWeight: "900", letterSpacing: 2.2 },
  badgeMark: { color: "#172544", fontSize: 40, fontWeight: "900", letterSpacing: -2, marginTop: 8 },
  badgeMyanmar: { color: "#7E641D", fontSize: 15, fontWeight: "800", marginTop: 4 },
  sourceCard: { backgroundColor: palette.paper, borderRadius: 26, padding: 20, shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 7 }, elevation: 4 },
  fieldLabel: { color: "#A5A8B9", fontSize: 12, fontWeight: "900", letterSpacing: 2.2, marginBottom: 14 },
  urlInput: { color: palette.ink, fontSize: 19, fontWeight: "600", padding: 0, minHeight: 34 },
  inputHint: { color: palette.red, fontSize: 12, marginTop: 7 },
  sourceActionRow: { borderTopWidth: 1, borderTopColor: palette.border, marginTop: 17, paddingTop: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  sourceMeta: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1, minWidth: 0 },
  linkIconBox: { width: 42, height: 42, borderRadius: 13, backgroundColor: palette.blueSoft, alignItems: "center", justifyContent: "center" },
  sourceMetaCopy: { flex: 1, minWidth: 0 },
  sourceDomain: { color: "#353949", fontSize: 14, fontWeight: "800" },
  sourceHint: { color: "#A0A3B2", fontSize: 11, marginTop: 3 },
  extractButton: { backgroundColor: palette.blue, borderRadius: 16, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 15, paddingVertical: 14, minHeight: 50 },
  extractButtonText: { color: palette.paper, fontSize: 14, fontWeight: "900" },
  disabledButton: { opacity: 0.7 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  errorCard: { backgroundColor: palette.redSoft, borderRadius: 24, padding: 17, marginTop: 18, flexDirection: "row", gap: 13, borderWidth: 1, borderColor: "#F0BEC2" },
  errorIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: palette.red, alignItems: "center", justifyContent: "center" },
  errorCopy: { flex: 1 },
  errorTitle: { color: palette.red, fontSize: 16, fontWeight: "900", marginBottom: 6 },
  errorMessage: { color: "#633840", fontSize: 14, lineHeight: 21 },
  errorDetail: { color: "#8A5660", fontSize: 11, lineHeight: 17, marginTop: 8 },
  retryButton: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 7, marginTop: 12, backgroundColor: "#FFF6F4", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  retryText: { color: palette.red, fontSize: 13, fontWeight: "900" },
  knownFixCard: { backgroundColor: palette.canvasSoft, borderRadius: 20, padding: 15, marginTop: 18, flexDirection: "row", gap: 12, borderWidth: 1, borderColor: "#2A2C33" },
  knownFixIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: "#202C4A", alignItems: "center", justifyContent: "center" },
  knownFixCopy: { flex: 1 },
  knownFixTitle: { color: "#E9ECF4", fontSize: 14, fontWeight: "800", marginBottom: 5 },
  knownFixText: { color: "#989CAA", fontSize: 13, lineHeight: 19 },
  sampleButton: { alignSelf: "center", marginTop: 16, flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: "#202A47", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  sampleButtonText: { color: "#D7E2FF", fontSize: 13, fontWeight: "800" },
  reviewSection: { marginTop: 30 },
  reviewHeadingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 15 },
  reviewTitle: { color: "#F2F3F8", fontSize: 25, fontWeight: "900", letterSpacing: -0.4 },
  typePill: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 20, backgroundColor: "#202A47", paddingHorizontal: 11, paddingVertical: 8 },
  typeDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: palette.green },
  typePillText: { color: "#C7D6FF", fontSize: 11, fontWeight: "900", letterSpacing: 1.2 },
  contentCard: { backgroundColor: palette.paper, borderRadius: 24, padding: 18 },
  contentTopRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  contentIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: palette.blueSoft, alignItems: "center", justifyContent: "center" },
  contentTopCopy: { flex: 1 },
  contentTitle: { color: palette.ink, fontSize: 17, lineHeight: 22, fontWeight: "900" },
  contentStatus: { color: palette.mutedDark, fontSize: 11, marginTop: 4 },
  contentText: { color: "#4B4E5B", fontSize: 14, lineHeight: 22, marginTop: 17 },
  tabBar: { flexDirection: "row", gap: 8, marginTop: 14 },
  resultTab: { flex: 1, backgroundColor: "#1C1E25", borderRadius: 15, paddingHorizontal: 10, paddingVertical: 12, minHeight: 65, justifyContent: "center" },
  resultTabActive: { backgroundColor: palette.paper },
  resultTabIndex: { color: "#767A8C", fontSize: 11, fontWeight: "900", marginBottom: 5 },
  resultTabIndexActive: { color: "#B2861F" },
  resultTabLabel: { color: "#A8ABB9", fontSize: 12, lineHeight: 16, fontWeight: "700" },
  resultTabLabelActive: { color: "#555866" },
  resultCard: { backgroundColor: palette.paper, borderRadius: 24, marginTop: 10, overflow: "hidden" },
  tabBody: { padding: 18 },
  tabBodyTitle: { color: palette.ink, fontSize: 18, fontWeight: "900" },
  tabBodyMeta: { color: palette.mutedDark, fontSize: 12, marginTop: 5 },
  tabBodyText: { color: "#4B4E5B", fontSize: 14, lineHeight: 22, marginTop: 17 },
  reviewModeRow: { flexDirection: "row", gap: 8, marginTop: 14 },
  reviewModeButton: { flex: 1, alignItems: "center", borderRadius: 12, paddingVertical: 10, backgroundColor: "#F1F2F6" },
  reviewModeButtonActive: { backgroundColor: palette.blue },
  reviewModeText: { color: palette.mutedDark, fontSize: 12, fontWeight: "900" },
  reviewModeTextActive: { color: palette.paper },
  reviewStatsRow: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginTop: 14 },
  reviewStatsText: { color: "#6D7182", fontSize: 11, fontWeight: "800" },
  reviewSearchInput: { color: palette.ink, backgroundColor: "#F5F6FA", borderWidth: 1, borderColor: "#E2E3E8", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 12, fontSize: 13 },
  deckSummaryCard: { backgroundColor: "#F4F7FF", borderRadius: 16, padding: 14, marginTop: 14, borderWidth: 1, borderColor: "#D8E3FF" },
  deckSummaryTitle: { color: "#243A78", fontSize: 15, fontWeight: "900" },
  deckSummaryText: { color: "#53618A", fontSize: 12, lineHeight: 19, marginTop: 7 },
  deckActionRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  deckActionButton: { flex: 1, alignItems: "center", backgroundColor: palette.blueSoft, borderRadius: 12, padding: 11 },
  deckActionText: { color: "#3557A2", fontSize: 11, fontWeight: "900", textAlign: "center" },
  deckClearButton: { alignItems: "center", justifyContent: "center", backgroundColor: "#F5F6FA", borderRadius: 12, paddingHorizontal: 14 },
  deckClearText: { color: palette.mutedDark, fontSize: 11, fontWeight: "900" },
  relatedList: { marginTop: 15, gap: 11 },
  relatedRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EFF0F3" },
  relatedDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: palette.blue },
  relatedIndex: { color: palette.blue, fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  relatedText: { color: "#494C59", fontSize: 14, fontWeight: "700", flex: 1 },
  relatedUrl: { color: "#8A8E9C", fontSize: 10, marginTop: 3 },
  relatedStatus: { color: "#6D7182", fontSize: 10, fontWeight: "800", marginTop: 3 },
  deckRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: "#EFF0F3" },
  deckExportButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: palette.blue, borderRadius: 14, paddingVertical: 13, marginTop: 18 },
  deckExportText: { color: palette.paper, fontSize: 12, fontWeight: "900" },
  deckTranslateButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#E9F0FF", borderRadius: 14, paddingVertical: 12, marginTop: 18 },
  deckTranslateText: { color: "#3557A2", fontSize: 12, fontWeight: "900" },
  excludedHeading: { color: palette.ink, fontSize: 14, fontWeight: "900", marginTop: 20 },
  excludedList: { marginTop: 8, gap: 8 },
  excludedRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#F7F7F9", borderRadius: 10, padding: 9 },
  excludedTitle: { color: "#555866", fontSize: 11, fontWeight: "800" },
  excludedMeta: { color: "#8A8E9C", fontSize: 10, lineHeight: 15, marginTop: 3 },
  showMoreButton: { alignItems: "center", backgroundColor: palette.blueSoft, borderRadius: 13, paddingHorizontal: 13, paddingVertical: 12, marginTop: 15 },
  showMoreText: { color: "#3557A2", fontSize: 12, fontWeight: "900" },
  emptyReviewText: { color: palette.mutedDark, fontSize: 13, textAlign: "center", paddingVertical: 18 },
  translationHeader: { flexDirection: "row", alignItems: "center", gap: 11 },
  translationIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: palette.yellowSoft, alignItems: "center", justifyContent: "center" },
  translationIconText: { color: "#8D6C1F", fontSize: 22, fontWeight: "900" },
  translationHeaderCopy: { flex: 1 },
  tipRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: palette.blueSoft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginTop: 16 },
  tipText: { color: "#3557A2", fontSize: 12, fontWeight: "700", flex: 1 },
  slideList: { marginTop: 15, gap: 9 },
  slideRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#F5F6FA", borderRadius: 13, padding: 11 },
  slideNumber: { width: 32, height: 32, borderRadius: 10, backgroundColor: palette.blue, alignItems: "center", justifyContent: "center" },
  slideNumberText: { color: palette.paper, fontSize: 11, fontWeight: "900" },
  slideTitle: { color: "#494C59", fontSize: 13, fontWeight: "800", flex: 1 },
  exportRow: { marginTop: 25, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  exportTitle: { color: "#F2F3F8", fontSize: 21, fontWeight: "900" },
  exportButton: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: palette.yellow, borderRadius: 15, paddingHorizontal: 16, paddingVertical: 13 },
  exportButtonText: { color: palette.ink, fontSize: 14, fontWeight: "900" },
  exportedButton: { backgroundColor: "#D7F4E8" },
  exportedButtonText: { color: "#187653" },
  toast: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#E7F7F0", borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11, marginTop: 18 },
  toastText: { color: "#287456", fontSize: 13, fontWeight: "800", flex: 1 },
  footerRule: { height: 1, backgroundColor: "#3C3E45", marginTop: 32 },
  footerText: { color: "#777B8D", fontSize: 10, fontWeight: "700", letterSpacing: 1.1, marginTop: 13, lineHeight: 16 },
});
