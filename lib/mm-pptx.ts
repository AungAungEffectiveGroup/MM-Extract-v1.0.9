import JSZip from "jszip";

export type LocalPptxPage = {
  title: string;
  url: string;
  category: string;
  content: string;
};

const esc = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&apos;");

const textLines = (value: string, max = 120): string[] => {
  const clean = value
    .replace(/^```[\s\S]*?```$/gm, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*\d+[.)]\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[\\*_`>#]/g, "")
    .trim();
  const result: string[] = [];
  for (const paragraph of clean.split(/\n\s*\n/).filter(Boolean)) {
    for (let i = 0; i < paragraph.length; i += max) result.push(paragraph.slice(i, i + max));
  }
  return result.length ? result.slice(0, 28) : ["စာသားအကြောင်းအရာ မရှိသေးပါ။"];
};

const run = (value: string, size = 1800, color = "172033", bold = false) =>
  `<a:r><a:rPr lang="my-MM" sz="${size}"${bold ? " b=\"1\"" : ""}><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Noto Sans Myanmar"/><a:ea typeface="Noto Sans Myanmar"/><a:cs typeface="Noto Sans Myanmar"/></a:rPr><a:t>${esc(value)}</a:t></a:r>`;

const paragraph = (value: string, size = 1800, color = "172033", bold = false) =>
  `<a:p><a:pPr marL="0" indent="0"/><a:rPr lang="my-MM" sz="${size}"${bold ? " b=\"1\"" : ""}/>${run(value, size, color, bold)}<a:endParaRPr lang="my-MM" sz="${size}"/></a:p>`;

const shape = (id: number, name: string, x: number, y: number, cx: number, cy: number, body: string, fill?: string) =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${fill ? `<a:solidFill><a:srgbClr val="${fill}"/></a:solidFill>` : "<a:noFill/>"}<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${body}</p:txBody></p:sp>`;

const slideXml = (title: string, category: string, url: string, lines: string[], cover = false) => {
  const body = cover
    ? shape(2, "Title", 800000, 1500000, 10600000, 1400000, paragraph(title, 3000, "FFFFFF", true), "173B72") +
      shape(3, "Subtitle", 900000, 3400000, 10400000, 1000000, paragraph("ရွေးချယ်ထားသော documentation pages များကို PowerPoint အဖြစ် ပြင်ဆင်ထားပါသည်။", 1700, "DCE8FF"), "173B72")
    : shape(2, "TopBar", 0, 0, 12192000, 180000, "<a:p/>", "2F66E8") +
      shape(3, "Category", 650000, 420000, 4200000, 400000, paragraph(category, 1000, "2F66E8", true)) +
      shape(4, "Title", 650000, 850000, 11200000, 900000, paragraph(title, 2300, "172033", true)) +
      shape(5, "Content", 720000, 1900000, 11100000, 4100000, lines.map((line) => paragraph(line, 1500)).join("")) +
      shape(6, "Source", 720000, 6460000, 11100000, 300000, paragraph(url, 800, "596579"));
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${body}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
};

const slideRel = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>`;
const layoutRel = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>`;
const masterRel = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>`;
const presentationRel = (count: number) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>${Array.from({ length: count }, (_, i) => `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i + 1}.xml"/>`).join("")}</Relationships>`;
const masterXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMap accent1="2F66E8" accent2="173B72" bg1="FFFFFF" bg2="FFFFFF" folHlink="0000FF" hlink="0000FF" tx1="172033" tx2="172033"/></p:sldMaster>`;
const layoutXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
const themeXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="MM Extract"><a:themeElements><a:clrScheme name="MM"><a:dk1><a:sysClr val="windowText" lastClr="172033"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="173B72"/></a:dk2><a:lt2><a:srgbClr val="F3F6FC"/></a:lt2><a:accent1><a:srgbClr val="2F66E8"/></a:accent1><a:accent2><a:srgbClr val="173B72"/></a:accent2><a:hlink><a:srgbClr val="0000FF"/></a:hlink><a:folHlink><a:srgbClr val="800080"/></a:folHlink></a:clrScheme><a:fontScheme name="MM"><a:majorFont><a:latin typeface="Noto Sans Myanmar"/></a:majorFont><a:minorFont><a:latin typeface="Noto Sans Myanmar"/></a:minorFont></a:fontScheme><a:fmtScheme name="MM"><a:fillStyleLst/><a:lnStyleLst/><a:effectStyleLst/><a:bgFillStyleLst/></a:fmtScheme></a:themeElements></a:theme>`;

export async function createLocalPptx(title: string, pages: LocalPptxPage[]): Promise<string> {
  const zip = new JSZip();
  const slideCount = 1 + pages.length;
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${Array.from({ length: slideCount }, (_, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("")}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  zip.file("ppt/presentation.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${Array.from({ length: slideCount }, (_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 2}"/>`).join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  zip.file("ppt/_rels/presentation.xml.rels", presentationRel(slideCount));
  zip.file("ppt/slideMasters/slideMaster1.xml", masterXml);
  zip.file("ppt/slideMasters/_rels/slideMaster1.xml.rels", masterRel);
  zip.file("ppt/slideLayouts/slideLayout1.xml", layoutXml);
  zip.file("ppt/slideLayouts/_rels/slideLayout1.xml.rels", layoutRel);
  zip.file("ppt/theme/theme1.xml", themeXml);
  zip.file("docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"><dc:title>${esc(title)}</dc:title><dc:creator>MM Extract</dc:creator></cp:coreProperties>`);
  zip.file("docProps/app.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>MM Extract</Application><PresentationFormat>Widescreen</PresentationFormat><Slides>${slideCount}</Slides></Properties>`);
  zip.file("ppt/slides/slide1.xml", slideXml(title || "MM Extract Documentation Deck", "MM Extract", "", [], true));
  zip.file("ppt/slides/_rels/slide1.xml.rels", slideRel);
  pages.forEach((page, index) => {
    const n = index + 2;
    zip.file(`ppt/slides/slide${n}.xml`, slideXml(page.title, page.category, page.url, textLines(page.content)));
    zip.file(`ppt/slides/_rels/slide${n}.xml.rels`, slideRel);
  });
  return zip.generateAsync({ type: "base64", compression: "DEFLATE", compressionOptions: { level: 6 } });
}
