# MM Extract Phase 1.3 — fast detail-page fix (cumulative 1 + 1.1 + 1.2 + 1.3)

## Why
A Draftsperson detail page (e.g. /download/sofa/) links to home, categories
and dozens of other detail pages, so the crawl walked the whole site
(93 pages) before inspecting the one file on the page. Phase 1.3 crawls a
detail page as a SINGLE page: collect its file candidates and finish.
Category pages and ordinary sites (effectivegroup.org) crawl as before.
Inspection is also capped at 60 ambiguous files per run (extras stay
visible as UNKNOWN).

## Apply
1. Copy these files into your repo, replacing the old ones (same paths):
   - app/(tabs)/index.tsx
   - lib/mm-pipeline.ts
   - lib/mm-v2-pipeline.ts
   - server/routers.ts
   - tests/cad-bim-discovery.test.ts
2. Commit and push to `main`. GitHub Actions builds the APK automatically.
3. Wait for green ✓, download the `mm-extract-apk` artifact, unzip.
4. Back up your MM Extract Export folder first. If Android refuses to
   install over the old app (signing difference, as before), uninstall
   the old app after backup, then install the new APK.
5. Retest https://families.draftsperson.net/download/sofa/
   Expect: "Detail page mode" progress, finishes in seconds, 1 page,
   1 file (.RFA with original filename, or UNKNOWN still exportable).
   Then https://blocks.draftsperson.net/download/1-seater-lounge/ for .DWG.
