"""Capture the live MM Extract preview with a Myanmar-capable font stack."""
import sys
from playwright.sync_api import sync_playwright

out = sys.argv[1] if len(sys.argv) > 1 else "demo/screenshots/review-translation.png"

with sync_playwright() as p:
    browser = p.chromium.connect_over_cdp("http://localhost:9222")
    page = None
    for context in browser.contexts:
        for candidate in context.pages:
            if "8081-" in candidate.url:
                page = candidate
                break
        if page:
            break
    if page is None:
        raise SystemExit("preview page not found")
    page.add_style_tag(
        content='*{font-family:"Noto Sans Myanmar","Padauk","Noto Sans",system-ui,sans-serif !important;}'
    )
    page.wait_for_timeout(800)
    page.screenshot(path=out)
    print("saved", out, "url", page.url)
