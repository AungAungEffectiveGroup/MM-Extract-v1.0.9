import { htmlToMarkdown } from "../lib/mm-pipeline";

async function main() {
  const url = process.argv[2];
  if (!url) throw new Error("usage: tsx scripts/fetch-source-md.ts <url>");
  const api = process.env.API_BASE ?? "http://localhost:3000";

  const response = await fetch(`${api}/api/trpc/crawl.fetchPage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ json: { url } }),
  });
  const payload = await response.json();
  const page = payload?.result?.data?.json;
  if (!page?.html) throw new Error(JSON.stringify(payload).slice(0, 500));
  const { title, markdown } = htmlToMarkdown(page.html, page.finalUrl);
  console.log(`# ${title}\n\n> Source: ${page.finalUrl}\n\n${markdown}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
