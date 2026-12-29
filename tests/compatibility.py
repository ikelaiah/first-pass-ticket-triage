"""Release checks against the static application, using Playwright's browser engines."""

import json
import os
import sys
import traceback
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright, expect


def check(page, url):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def upload(label, data):
        page.get_by_label(label, exact=True).set_input_files({
            "name": "test.json", "mimeType": "application/json",
            "buffer": json.dumps(data).encode(),
        })

    def download(name):
        with page.expect_download() as event:
            button(name).click()
        return json.loads(event.value.path().read_text())

    page.goto(url + "tests/tests.html")
    page.locator("#summary.pass, #summary.fail").wait_for(timeout=90000)
    if page.locator("#summary.fail").count():
        raise AssertionError(page.locator("li.fail").all_text_contents()[:3])
    print(page.locator("#summary.pass").inner_text(), flush=True)
    page.clock.install()
    page.clock.set_fixed_time("2026-03-01T12:00:00Z")
    page.goto(url)
    ticket = page.locator("#ticket-input")
    verdict = page.locator("#verdict")
    analyse = page.locator("#analyse-btn")
    analyse.click()
    expect(ticket).to_be_focused()
    ticket.fill("All schools affected. No pupil can submit in Canvas. The exam is live. No workaround.")
    analyse.click()
    expect(verdict).to_contain_text("P1")
    expect(page.locator(".verdict-action")).to_contain_text("investigate")
    expect(page.locator("#next-action")).to_contain_text("Current failure confirmed")
    ticket.fill("Edumate is working. One teacher cannot print.")
    ticket.press("Control+Enter")
    expect(verdict).to_contain_text("P3")
    page.locator("#profile-select").select_option("tertiary")
    ticket.fill("All students can see each other’s grades in the student portal.")
    analyse.click()
    expect(verdict).to_contain_text("P1")
    page.locator(".more-sections summary").click()
    button("Review decision").click()
    expect(page.locator("#reviews-panel summary")).to_be_focused()
    button("Save review").click()
    reviews = download("Export reviews")
    assert reviews == [dict(level="tertiary", suggested="P1", decision="P1", reason="Agreed")]
    button("Delete review 1").click()
    expect(button("Save review")).to_be_visible()
    page.locator("#share-btn").click()
    assert "#t=" in page.url and "profile=tertiary" in page.url
    page.reload()
    expect(ticket).to_have_value("All students can see each other’s grades in the student portal.")
    ticket.fill("QuizDesk is down.")
    page.wait_for_function("!location.hash.includes('t=')", timeout=3000)
    page.locator("#settings summary").click()
    config = dict(version=1, level="tertiary", name="Test University", unit="faculty",
                  count=3, services=[dict(name="QuizDesk", aliases=["Quiz Desk"],
                  critical=True, shared=False, minimum="P2", period="Examinations",
                  start="2026-03-02", end="2026-03-05", seasonal="P1")])
    upload("Import settings JSON", config)
    expect(page.locator("#settings [role=status]")).to_contain_text("Loaded tertiary")
    assert download("Export settings") == config
    button("Preview priority").click()
    expect(page.locator(".comparison").last).to_contain_text("P2")
    button("Apply settings").click()
    analyse.click()
    expect(verdict).to_contain_text("P2")
    page.clock.set_fixed_time("2026-03-02T12:00:00Z")
    analyse.click()
    expect(verdict).to_contain_text("P1")
    page.locator("#evaluation summary").first.click()
    upload("Local evaluation file", [
        dict(level="tertiary", expected="P1", date="2026-03-02", ticket="QuizDesk is down."),
        dict(level="tertiary", expected="P2", date="2026-03-01", ticket="QuizDesk is down.")
    ])
    button("Run evaluation").click()
    report = download("Download report")
    assert report["summary"]["correct"] == 2 and "QuizDesk" not in str(report)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


if __name__ == "__main__":
    engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
    root = Path(__file__).resolve().parents[1]
    handler = partial(SimpleHTTPRequestHandler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        executable = os.getenv("CHROMIUM") if engine == "chromium" else None
        browser = None
        errors = []
        try:
            browser = getattr(pw, engine).launch(executable_path=executable)
            page = browser.new_page(viewport={"width": 390, "height": 820}, timezone_id="UTC",
                                    reduced_motion="reduce")
            page.on("pageerror", lambda error: errors.append(str(error)))
            check(page, f"http://127.0.0.1:{server.server_port}/")
            assert not errors, errors
            print(engine, browser.version, "passed")
        except Exception as error:
            if os.getenv("GITHUB_ACTIONS"):
                frames = traceback.extract_tb(error.__traceback__)
                source = next((f for f in reversed(frames) if f.filename.endswith("compatibility.py")), frames[-1])
                details = " ".join(str(error).split())[:450]
                print(f"::error file=tests/compatibility.py,line={source.lineno}::{engine} {source.line} {details} {errors[:2]}")
            raise
        finally:
            if browser:
                browser.close()
            server.shutdown()
