# MM Extract v2 Report

- Status: implementation complete; release APK build pending Android SDK availability
- Version: 2.0.0 (versionCode 4)
- Architecture: upgraded existing MM-Extract Android app, not a separate app
- Workflow: same-domain crawl → supported-resource discovery → reports → user-selected export → final report

## Supported resources

`.pdf`, `.zip`, `.rar`, `.epub`, `.pptx`, `.docx`, `.xlsx`

## Initial reports

The app generates `Crawl-History.md`, `Found-urls.md`, and `Sitemap.md` immediately after discovery. It then generates `Report.md` after selected-file export.

## Safety policy

- Same-origin crawling only
- Public HTTP(S) URLs only; no credentials or private-network targets
- `robots.txt` respected by default
- One crawl request at a time with a 900 ms minimum delay
- Maximum 500 pages / 650 requests per host by default
- Redirects and scripted download endpoints are inspected through the validated server route
- No stealth evasion, brute-force URL guessing, credential bypass, or parallel request flood
- 403/429 and crawl failures are surfaced in the reports

## Additional proposed features

1. Pause/resume crawl with a persistent queue.
2. Per-extension filters and duplicate detection by checksum.
3. Optional HTTP cache and conditional requests using ETag/Last-Modified.
4. Export manifest with byte size, MIME type, checksum, redirect chain, and source page.
5. Crawl schedule and change detection for repeat documentation audits.
