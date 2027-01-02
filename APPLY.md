# MM Extract Phase 1.2 fix

## What was wrong (from the 2027-01-02 report)
Phase 1.1 fixed fetching: the sofa page WAS visited. But 88 pages / 751 URLs
were crawled and 0 files found, because:
1. Signed download links (?wpdmdl=...) were queued as crawl pages, expanding
   one detail page into a whole-site crawl (and robots.txt
   "Disallow: /*?wpdmdl=" was not honored).
2. Ambiguous candidates were resolved only by the server; the deployed
   server runs older code with no filename for application/octet-stream
   files, so every .rfa/.dwg candidate was silently dropped.

## Fixes in this patch (client-side only, no server update needed)
- Download links are never queued as crawl pages; robots query/wildcard
  rules (/*?wpdmdl=) are honored.
- If server inspection gives no extension, the app inspects directly
  (HEAD, then 1-byte Range GET) and reads the Content-Disposition filename.
- If still unresolved, the file stays visible as UNKNOWN (exports as .bin)
  instead of disappearing.
- Same signed file with different link params is inspected only once.
- File download now sends the same browser-compatible headers as fetching.

These files include Phase 1 + 1.1 + 1.2 together, so copying them over a
repo that already has 1.1 is safe.

## Apply
1. Unzip. Copy `lib\mm-pipeline.ts`, `lib\mm-v2-pipeline.ts`,
   `app\(tabs)\index.tsx` (and optionally `tests\cad-bim-discovery.test.ts`)
   into your repo, replacing the old files.
2. Commit and push to `main`. GitHub Actions ("Build Android APK") starts
   automatically. Wait for the green check.
3. Download the new `mm-extract-apk` artifact, unzip, install
   `mm-extract.apk` over the current app (do not uninstall first).
4. Retest: paste https://families.draftsperson.net/download/sofa/
   Tap Get Supported Files. It should finish much faster and show the sofa
   as .RFA with its original filename (or UNKNOWN if inspection is blocked —
   still selectable/exportable). Tick it and export.
5. Also test https://blocks.draftsperson.net/download/1-seater-lounge/
   Expect .DWG. Open both in Revit/AutoCAD.
6. Note: a detail page still links to category/other detail pages, so the
   crawl may visit linked pages — but download links no longer queue, so it
   should not balloon like before. You can stop the crawl once your file
   appears; found files are kept.

Tests: TypeScript clean, 42 tests passing (6 new for this fix).
