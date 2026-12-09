# MM Extract demo — working notes

## Deployment
- Source: `/home/ubuntu/mmextract` (unzipped from `/home/ubuntu/upload/mmextract-v1.0.9-source.zip`)
- App preview (Expo web, port 8081): https://8081-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer/
- API (port 3000): https://3000-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer/api/health
- API env used: `BUILT_IN_FORGE_API_URL=${OPENAI_API_BASE%/v1}`, `BUILT_IN_FORGE_API_KEY=$OPENAI_API_KEY`, `MM_TRANSLATION_MODEL=gpt-6-luna`, `MM_TRANSLATION_REASONING=none`, `EXPO_PACKAGER_PROXY_URL=https://8081-...`
- Metro env: `EXPO_PUBLIC_API_BASE_URL=https://3000-...`, `EXPO_PUBLIC_...` requires `-c` cache clear.
- CORS: `EXPO_PACKAGER_PROXY_URL` must match the 8081 preview origin, otherwise tRPC returns 403.

## Code changes
1. `server/routers.ts`
   - Expanded `MYANMAR_TRANSLATION_STYLE` to match skill: full content/order, numbered steps/examples/definitions/qualifiers/formulas/repetition, heading lines on their own line, textbook tone, technical terms in English, source links/attribution, no preface.
   - Added `TRANSLATION_MODEL` (env `MM_TRANSLATION_MODEL`, default `gpt-6.1-sol`), `TRANSLATION_MAX_TOKENS` (env, default 4096), `TRANSLATION_REASONING` (env, optional).
   - `fetchPublicPage` now returns `{ html, contentType, status, finalUrl }`; errors include status + content type.
   - `crawl.fetchPage` returns the richer object (client still reads `.html`).
2. `lib/mm-pipeline.ts`
   - `fetchHtml` prefers `serverFetchFallback` first (server fetch route) then direct browser fetch, to bypass CORS.
3. `app/(tabs)/index.tsx`
   - `extractFromUrl` catches browser fetch failure and calls `fetchHtml(url)` (server route) for the starting page, returning `parseHtml(..., "Server fetch · text/html", url)`.
4. `scripts/mm-demo.ts` — demo pipeline: crawls via tRPC, section-level translation, manifest + per-page Markdown + ZIP.

## Models
- gpt-6.1-sol: production default; top quality but high cost; sandbox single-call budget 50 credits fails with max 4096/long prompt.
- gpt-6-luna: low cost, works at 4096, formal style prompt produces desired `... ပြုလုပ်ရမည်။`; used for demo with `MM_TRANSLATION_REASONING=none` (~2.4s per short call).

## Demo artifacts
- Markdown Guide crawl: 83 pages read, 1 failed, 84 total; 5 core pages translated.
- `demo/MM-Extract-MarkdownGuide.zip` (in progress).
- Google Search Console URL Inspection page: https://support.google.com/webmasters/answer/9012289 (fetch works via server route).
- Screenshots: `demo/screenshots/source-screen.png`, `review-archive.png`, `review-translation.png`.

## Browser note
- Cloud browser CDP at http://localhost:9222; Playwright can connect and screenshot. App uses an inner ScrollView; scroll container found by overflowY auto/scroll.
- Install/inject Noto Sans Myanmar font for clean Burmese rendering if needed (`fc-list` shows fonts installed).
