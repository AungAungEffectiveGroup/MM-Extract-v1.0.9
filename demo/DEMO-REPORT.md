# MM Extract v1.0.9: live deployment, translation demo, and Android APK

The updated router is live on the Manus Sandbox, and both archives were generated through it. The Markdown Guide archive records 83 completed pages and one non-HTML failure. The Google Search Console archive contains a full translation of the URL Inspection page, with headings, links, and English technical terms preserved.

![MM Extract pipeline](pipeline.png)

## Deployment

| Item | Value |
| --- | --- |
| App preview | https://8081-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer/ |
| API | https://3000-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer |
| Health check | https://3000-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer/api/health |
| Source tree | `/home/ubuntu/mmextract` |

The preview and API URLs are sandbox-forwarded. They stay live while the sandbox is running and may stop after it sleeps. The updated source ZIP contains everything needed to redeploy.

The live routes were checked directly:

```text
GET /api/health -> {"ok":true,...}
crawl.fetchPage -> status=200, contentType=text/html,
                   finalUrl=https://markdownguide.offshoot.io/getting-started/,
                   htmlBytes=29842
translation.translate -> ထည့်သွင်းထားသော version ကို စစ်ဆေးရန်
                         `python --version` command ကို run ပြုလုပ်ရမည်။
```

## What changed in `server/routers.ts`

The `crawl.fetchPage` route now returns `{ html, contentType, status, finalUrl }` instead of a bare HTML string. It keeps the SSRF checks, private-address rejection, and four-hop redirect limit. A redirect is reported through `finalUrl`; a non-HTML response is rejected with the HTTP status and content type in the error message.

The translation prompt now follows the skill. It asks for the complete source in its original order, formal written endings, every heading on its own line with its original `#` markers, English technical terms explained in Myanmar, and preserved links, attribution, code, URLs, file names, and error messages. The model, output cap, and reasoning effort are configurable:

```ts
const TRANSLATION_MODEL = process.env.MM_TRANSLATION_MODEL?.trim() || "gpt-6.1-sol";
const TRANSLATION_MAX_TOKENS = Number(process.env.MM_TRANSLATION_MAX_TOKENS ?? 4096);
const TRANSLATION_REASONING = process.env.MM_TRANSLATION_REASONING?.trim();
```

`lib/mm-pipeline.ts` now tries the server route before a direct browser fetch, which avoids CORS failures. `app/(tabs)/index.tsx` uses the same route when the starting page is blocked in the browser. The Markdown converter also preserves anchor links and converts HTML tables into Markdown tables.

## Demo 1: Markdown Guide

Source: https://www.markdownguide.org/

The crawl discovered 84 URLs. Of those, 83 completed and one failed. The failed URL was `https://www.markdownguide.org/assets/markdown-cheat-sheet.md`; it returned `application/octet-stream`, and the route correctly rejected it as a non-HTML asset. The manifest records that URL under Failed pages instead of dropping it. Five core pages were translated: the main page, Getting Started, Cheat Sheet, Basic Syntax, and Extended Syntax.

The ZIP contains 84 files: the manifest plus one numbered Markdown file per page. The manifest records 83 completed pages, 5 translated pages, 1 failed page, and 0 pages skipped by the safety limit.

![Source extraction in the live app](screenshots/source-screen.png)

The source card shows `Server fetch · text/html`, which confirms that the browser used the new route rather than a direct fetch. The archive view shows the same page and failure counts.

![Archive review in the live app](screenshots/review-archive.png)

### Before and after: heading syntax

**Source**

> To create a heading, add number signs (`#`) in front of a word or phrase. The number of number signs you use should correspond to the heading level. For example, to create a heading level three (`<h3>`), use three number signs (e.g., `### My Header`).

**Myanmar**

> ခေါင်းစဉ်တစ်ခု ဖန်တီးရန် စကားလုံး သို့မဟုတ် စကားစုတစ်ခု၏ ရှေ့တွင် number sign (`#`) များ ထည့်ရမည်။ အသုံးပြုသော number sign အရေအတွက်သည် ခေါင်းစဉ်အဆင့်နှင့် ကိုက်ညီရမည်။ ဥပမာ၊ ခေါင်းစဉ်အဆင့် ၃ (`<h3>`) ဖန်တီးရန် number sign သုံးခုကို အသုံးပြုရမည် (ဥပမာ၊ `### My Header`)။

The heading text stays in place, the Markdown markers and code spans are unchanged, and `number sign` remains in English while the explanation is in Myanmar. The formal ending `ထည့်ရမည်` replaces a conversational instruction.

## Demo 2: Google Search Console

Source: https://support.google.com/webmasters/answer/9012289

The URL Inspection page was crawled and translated as a focused style sample. The manifest records 1 completed page, 1 translated page, 0 failures, and 48 links skipped by the explicit `--max-pages 1` safety limit. The page split into 22 translation sections.

### Before and after: opening paragraph

**Source**

> The URL Inspection tool provides information about Google's indexed version of a specific page, and also allows you to test whether a URL might be indexable. Information includes details about structured data, video, linked AMP, and indexing/indexability.

**Myanmar**

> URL Inspection tool သည် သတ်မှတ်ထားသော page တစ်ခု၏ Google index ထဲရှိ version အကြောင်း အချက်အလက်များကို ပေးသည့်အပြင် URL တစ်ခုကို index လုပ်နိုင်ခြေရှိ၊ မရှိ စမ်းသပ်နိုင်စေသည်။ ထိုအချက်အလက်များတွင် structured data၊ video၊ ချိတ်ဆက်ထားသော AMP နှင့် indexing/indexability ဆိုင်ရာ အသေးစိတ်အချက်များ ပါဝင်သည်။

`URL Inspection tool`, `Google index`, `structured data`, `video`, `AMP`, and `indexing/indexability` stay in English. The sentence uses formal explanatory endings (`ပေးသည်`, `စေသည်`, `ပါဝင်သည်`) instead of chatty Myanmar.

### Before and after: a common task

**Source**

> See the status of a URL in the Google index : Retrieve information about Google's indexed version of your page. See why Google could or couldn't index your page.

**Myanmar**

> **Google index ထဲရှိ URL ၏ အခြေအနေကို ကြည့်ရန်** : သင့် page ၏ Google index ထဲရှိ version အကြောင်း အချက်အလက်များကို ရယူနိုင်သည်။ Google က သင့် page ကို အဘယ်ကြောင့် index လုပ်နိုင်ခဲ့သည် သို့မဟုတ် မလုပ်နိုင်ခဲ့သည်ကို ကြည့်ရှုနိုင်သည်။

The bullet label stays bold, the colon stays in place, and the explanation keeps the cause-and-effect relationship in two formal sentences.

The source link on that bullet is preserved as a Markdown link to the `#using_the_tool` anchor in the exported file. The regenerated GSC page contains 310 Markdown link occurrences, including anchors, the Search Console action link, and the Google-InspectionTool documentation link.

### Heading structure

The translated file keeps every heading on its own line and never merges a heading into the paragraph below it. Heading levels can be promoted when Google's HTML presents a section label as bold text rather than a heading tag. For example:

```markdown
## URL Inspection report နှင့် test အကြောင်း

## အသုံးများသော လုပ်ဆောင်ချက်များ

## မစမ်းသပ်သည့်အရာများ

## Google index အတွင်းရှိ URL တစ်ခု၏ အခြေအနေကို ကြည့်ရှုခြင်း
```

Google's HTML uses bold section labels instead of heading tags in several places, so the translator rendered those labels as Markdown headings. The remaining headings follow the source order. The translated page ends with an `## Original (English)` section that keeps the full English source beside the Myanmar version.

## How the output meets the skill

| Skill requirement | Evidence in this demo |
| --- | --- |
| Full content in original order | The URL Inspection page is translated across 22 sections; the original English is appended in full. |
| Formal, textbook-like Myanmar | Endings such as `ပေးသည်`, `စေသည်`, `ပါဝင်သည်`, and `ရမည်`; no `ပါတယ်` or `မယ်` endings in the samples. |
| English technical terms kept | `URL Inspection tool`, `Google index`, `structured data`, `AMP`, `canonical`, `Property`, `robots.txt`, `Sitemap`, `Core Web Vitals`. |
| Headings stay separate | Every translated heading is on its own line with explicit Markdown heading markers. |
| Links and attribution | Anchor links are converted to Markdown links; every page file starts with a `Source:` line. |
| One file per page and a manifest | 84 files in the Markdown Guide ZIP; 000-manifest.md plus 83 numbered page files. |
| Failures are reported | The Markdown Guide manifest lists the non-HTML asset and its content type; the GSC manifest reports 0 failures and 48 skipped links. |
| Full-text review | The live app shows the complete translation in the Myanmar translation tab, not a preview snippet. |

## Android APK

The installable APK is [MM-Extract-v1.0.9-android.apk](MM-Extract-v1.0.9-android.apk), 73 MB. It carries package `space.manus.mmextract.t110346254726430`, version name `1.0.9`, version code `1`, and the label `MM Extract`. It includes native libraries for `arm64-v8a` and `armeabi-v7a`, with minimum SDK 24, target SDK 36, and compile SDK 37.

The APK is signed with the generated Android debug keystore using APK Signature Scheme v2. The certificate is `CN=Android Debug, OU=Android, O=Unknown, C=US`. This is suitable for sideloading and personal testing, not for publishing to Google Play. A Play Store release needs a private release keystore and an Android App Bundle.

The sandbox is an ARM64 host, while the Hermes compiler shipped with React Native 0.88 is an x86_64 binary. The build therefore uses JavaScriptCore instead of Hermes: `android/gradle.properties` sets `hermesEnabled=false`, and the APK contains `libjsc.so`. This changes the JavaScript engine, not the app's routes or translation behavior.

The API origin was baked into the bundle at build time. The embedded `assets/app.config` contains:

```json
"apiBaseUrl": "https://3000-iw1sd8b0rg9udfk4wm6sk-64ae6c41.us5.manus.computer"
```

That sandbox URL stays reachable only while the sandbox is running. To point the app at another server, set `EXPO_PUBLIC_API_BASE_URL` before prebuild or bundling, then rebuild. The APK's SHA-256 is `57ccc950f33094192e9ef302c8051819779be928a2093eef7451f8ce08c2c5f2`.

To install, copy the APK to the device, allow installation from the file manager or browser, and open the file. The build was verified with `aapt`, `apksigner`, and by inspecting the embedded bundle. No physical device or emulator was available in the sandbox, so launch behavior and on-device translation were not exercised.

## Configuration and limits

The demo used `gpt-6-luna` through `MM_TRANSLATION_MODEL` because `gpt-6.1-sol` exceeds the sandbox proxy's single-call credit budget with the long prompt and a 4096-token cap. The production default remains `gpt-6.1-sol`; set `MM_TRANSLATION_MODEL=gpt-6.1-sol` to use it on a runtime with a larger budget.

The running deployment used these variables:

```text
API: PORT=3000
     BUILT_IN_FORGE_API_URL=<LLM proxy>
     BUILT_IN_FORGE_API_KEY=<key>
     MM_TRANSLATION_MODEL=gpt-6-luna
     MM_TRANSLATION_REASONING=none
Web: EXPO_PUBLIC_API_BASE_URL=<API origin>
     EXPO_PACKAGER_PROXY_URL=<web preview origin>
```

`EXPO_PACKAGER_PROXY_URL` must match the web origin; otherwise the API rejects tRPC requests with a CORS error. The web build reads `EXPO_PUBLIC_API_BASE_URL` at bundle time, so changing it requires a Metro restart with a cleared cache.

The Google Search Console run is a one-page style sample, not a full support-site crawl. Its 48 skipped links are reported in the manifest because the skill requires the safety limit to be visible. The Markdown Guide run used a 120-page limit and did not hit it.

## Files

- [Android APK](MM-Extract-v1.0.9-android.apk)
- [APK build notes](APK-BUILD-NOTES.md)
- [Markdown Guide archive](MM-Extract-MarkdownGuide.zip)
- [Google Search Console archive](MM-Extract-Google-Search-Console.zip)
- [Updated source ZIP](mmextract-v1.0.9-updated.zip)
- [Updated router](server-routers.ts)
- [Router diff](router.diff)
- [Pipeline changes](pipeline.diff)
- [Starting-page fallback changes](index.diff)
- [Source screenshot](screenshots/source-screen.png)
- [Archive screenshot](screenshots/review-archive.png)
- [Translation screenshot](screenshots/review-translation.png)
