#!/usr/bin/env python3
"""Follow-up captures: registration cancellation result + delete confirmation dialog."""
from playwright.sync_api import sync_playwright

UI = "http://localhost:4200"
OUT = "/home/user/event-ops-portal/docs/screenshots"

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    ctx = browser.new_context(viewport={"width": 1366, "height": 900})
    page = ctx.new_page()

    # --- Registration cancellation (status-based) ---
    page.goto(UI + "/registrations", wait_until="networkidle")
    page.wait_for_selector("app-registration-list", timeout=15000)
    page.wait_for_timeout(800)
    # find a row whose status badge is ACTIVE, click its Cancel button
    rows = page.locator("table tbody tr")
    n = rows.count()
    clicked = False
    for i in range(n):
        row = rows.nth(i)
        if "ACTIVE" in (row.inner_text() or ""):
            row.get_by_text("Cancel", exact=True).click()
            clicked = True
            break
    print("cancel clicked:", clicked)
    page.wait_for_timeout(1200)
    page.screenshot(path=f"{OUT}/06c-registration-after-cancel.png")
    print("saved 06c-registration-after-cancel.png")

    # --- Delete confirmation dialog (evidence for delete flow) ---
    btn = page.locator("table tbody tr").first.get_by_text("Delete", exact=True)
    btn.click()
    page.wait_for_timeout(600)
    page.screenshot(path=f"{OUT}/06d-delete-confirm.png")
    print("saved 06d-delete-confirm.png")
    # dismiss dialog via its Cancel button
    page.locator("app-confirm-dialog").get_by_text("Cancel", exact=True).click()
    page.wait_for_timeout(400)

    browser.close()
print("FOLLOW-UP DONE")
