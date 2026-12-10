import PptxGenJS from "pptxgenjs";

const SHAPE_LINE = "line" as const;
const SHAPE_RECT = "rect" as const;

export type DeckPptxPage = {
  title: string;
  url: string;
  category: string;
  content: string;
};

const FONT = "Noto Sans Myanmar";
const COLORS = {
  navy: "173B72",
  blue: "2F66E8",
  ink: "172033",
  muted: "596579",
  paper: "FFFFFF",
  soft: "F3F6FC",
  line: "D9E2F2",
};

const cleanMarkdown = (value: string): string =>
  value
    .replace(/^```[\s\S]*?```$/gm, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const splitText = (value: string, maxLength = 2400): string[] => {
  const paragraphs = cleanMarkdown(value).split(/\n\s*\n/).filter(Boolean);
  const chunks: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current && current.length + paragraph.length + 2 > maxLength) {
      chunks.push(current);
      current = "";
    }
    current = current ? `${current}\n\n${paragraph}` : paragraph;
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : ["စာသားအကြောင်းအရာ မရှိသေးပါ။"];
};

const addFooter = (slide: PptxGenJS.Slide, pageNumber: number, total: number) => {
  slide.addShape(SHAPE_LINE, {
    x: 0.55, y: 7.05, w: 12.25, h: 0,
    line: { color: COLORS.line, width: 1 },
  });
  slide.addText(`MM Extract · ${pageNumber}/${total}`, {
    x: 0.6, y: 7.12, w: 3, h: 0.18,
    fontFace: FONT, fontSize: 8, color: COLORS.muted,
    margin: 0,
  });
};

export async function createDeckPptx(title: string, pages: DeckPptxPage[]): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = "MM Extract";
  pptx.subject = "Myanmar documentation learning deck";
  pptx.title = title;
  pptx.company = "MM Extract";
  pptx.theme = {
    headFontFace: FONT,
    bodyFontFace: FONT,
  };

  const totalSlides = 1 + pages.reduce((sum, page) => sum + splitText(page.content).length, 0);
  let slideNumber = 1;

  const cover = pptx.addSlide();
  cover.background = { color: COLORS.navy };
  cover.addText(title || "MM Extract Documentation Deck", {
    x: 0.75, y: 1.35, w: 11.6, h: 1.25,
    fontFace: FONT, fontSize: 28, bold: true,
    color: COLORS.paper, margin: 0.04,
    breakLine: false,
  });
  cover.addText("ရွေးချယ်ထားသော documentation pages များကို PowerPoint အဖြစ် ပြင်ဆင်ထားပါသည်။", {
    x: 0.8, y: 3.0, w: 10.8, h: 0.75,
    fontFace: FONT, fontSize: 17, color: "DCE8FF", margin: 0.04,
  });
  cover.addText(`${pages.length} pages · MM Extract`, {
    x: 0.8, y: 5.9, w: 5, h: 0.35,
    fontFace: FONT, fontSize: 12, color: "B9CCF5", margin: 0,
  });
  addFooter(cover, slideNumber++, totalSlides);

  for (const page of pages) {
    const chunks = splitText(page.content);
    chunks.forEach((chunk, chunkIndex) => {
      const slide = pptx.addSlide();
      slide.background = { color: COLORS.paper };
      slide.addShape(SHAPE_RECT, {
        x: 0, y: 0, w: 13.333, h: 0.18,
        line: { color: COLORS.blue, transparency: 100 },
        fill: { color: COLORS.blue },
      });
      slide.addText(page.category, {
        x: 0.65, y: 0.48, w: 3.2, h: 0.25,
        fontFace: FONT, fontSize: 10, bold: true,
        color: COLORS.blue, margin: 0,
      });
      slide.addText(`${page.title}${chunks.length > 1 ? ` (${chunkIndex + 1}/${chunks.length})` : ""}`, {
        x: 0.65, y: 0.82, w: 11.9, h: 0.68,
        fontFace: FONT, fontSize: 23, bold: true,
        color: COLORS.ink, margin: 0.02,
        fit: "shrink",
      });
      slide.addText(chunk, {
        x: 0.72, y: 1.85, w: 11.85, h: 4.55,
        fontFace: FONT, fontSize: 15, color: COLORS.ink,
        breakLine: false, valign: "top", margin: 0.08,
        fit: "shrink",
        paraSpaceAfter: 8,
        bullet: undefined,
      });
      slide.addText(page.url, {
        x: 0.72, y: 6.58, w: 11.7, h: 0.25,
        fontFace: "Aptos", fontSize: 8, color: COLORS.muted,
        margin: 0, fit: "shrink",
      });
      addFooter(slide, slideNumber++, totalSlides);
    });
  }

  return (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
}
