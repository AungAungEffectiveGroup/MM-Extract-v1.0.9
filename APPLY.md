# MM Extract Phase 1.4 fix (cumulative 1 + 1.1 + 1.2 + 1.3 + 1.4)

Fixes: detail page fetch "Fetch request has been canceled" was not retried,
and the old Manus server fallback (no crawl.fetchPage procedure) was tried
first on every page. Now: canceled fetches retry with backoff, direct fetch
goes first, server fallback only after direct fails and is disabled for the
session if the procedure does not exist.

## Apply
1. Copy all files in this zip into your repo, replacing old ones (same paths).
2. Commit and push to `main`. GitHub Actions "Build Android APK" starts automatically.
3. When green, download the `mm-extract-apk` artifact and unzip.
4. Back up your MM Extract Export folder. Uninstall/reinstall as you usually do
   (signing), then install the new APK.
5. Retest https://families.draftsperson.net/download/sofa/
   Expect: seconds, 1 page, 1 file (.RFA or UNKNOWN). Then lounge .DWG:
   https://blocks.draftsperson.net/download/1-seater-lounge/
6. If still 0 files, save Reports and send them — the failure note will show
   the new error after retries.
