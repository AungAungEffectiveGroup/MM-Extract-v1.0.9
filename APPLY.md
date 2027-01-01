# Phase 1 patch — CAD/BIM discovery in MM Extract

Base: MM-Extract-v1.0.9 repo at commit `2130dde` ("fix: restrict supported files and add crawl stop action").
Built/tested 2027-01-02 with Kelvin's approval. Nothing was committed or pushed.

## Files in this zip (copy over the repo root, keeping paths)

- `lib/mm-v2-pipeline.ts` — CAD/BIM extensions (dwg/dxf/rfa/rvt/ifc + 7z), "unknown" extension instead of guessed PDF, allowlisted cross-origin file hosts, pure `fileCandidatesFromHtml` discovery helper.
- `server/routers.ts` — `inspectResource` now also returns `fileName` (Content-Disposition) and `extensionHint`.
- `app/(tabs)/index.tsx` — ambiguous-file resolution for the new types (incl. octet-stream via inspected filename), original filename preserved on export, MIME map, CAD/BIM wording.
- `tests/cad-bim-discovery.test.ts` — new unit tests (11 tests).

## Apply

1. Unzip over a clean checkout of the repo (same paths overwrite).
2. Install: `pnpm install --frozen-lockfile` (pnpm 9.12.0; in the test environment this was run as `npx --yes pnpm@9.12.0 install --frozen-lockfile`).
3. Test: `pnpm test` — expect 36 passed, 1 skipped.
4. Typecheck: `pnpm check` — expect clean.
5. Build the Android APK the usual way (Manus Dashboard / EAS preview / GitHub Actions) — not done in Phase 1.

## Try it

Paste a Draftsperson detail page URL, e.g. `https://families.draftsperson.net/download/sofa/`
or `https://blocks.draftsperson.net/download/1-seater-lounge/`, run "Get Supported Files",
tick the file, export. The exported file should keep its original name
(e.g. `001-Furniture - Sofa - v2011.rfa`). Signed download links expire, so
discover and export in the same session.
