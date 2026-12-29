"""Optional keyboard and reflow checks. See docs/contributing.md."""

import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


def check_navigation(page, url):
    def focused(selector):
        assert page.locator(selector + ":focus").count(), selector

    press = page.keyboard.press
    for tabs, target in enumerate(
        ["#ticket-input", "#settings summary", "#evaluation summary"], start=1
    ):
        page.goto(url)
        for _ in range(tabs):
            press("Tab")
        press("Enter")
        focused(target)

    page.goto(url)
    page.locator("#ticket-input").fill("Edumate is down.")
    press("Control+Enter")
    focused("#result-heading")
    trigger = page.locator(".more-sections summary")
    trigger.focus()
    press("Enter")
    press("Tab")
    focused(".more-choices button:first-child")
    press("Escape")
    focused(".more-sections summary")
    press("Enter")
    page.get_by_role("button", name="Review decision", exact=True).click()
    focused("#reviews summary")
    trigger.click()
    page.get_by_role("button", name="Edit ticket", exact=True).click()
    focused("#ticket-input")
    page.locator("#settings summary").click()
    page.get_by_label("Number of units", exact=True).fill("0")
    page.get_by_role("button", name="Apply settings", exact=True).click()
    focused("input[type=number]")
    page.emulate_media(forced_colors="active")
    trigger.focus()
    press("Enter")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
        try:
            for width in (320, 1280):
                page = browser.new_page(
                    viewport={"width": width, "height": 640}, reduced_motion="reduce"
                )
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                check_navigation(page, f"http://127.0.0.1:{server.server_port}/")
                assert not errors, errors
                page.close()
                print(f"Keyboard and reflow checks passed at {width}px")
        finally:
            browser.close()
            server.shutdown()
