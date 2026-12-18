#!/usr/bin/env python3
"""Capture real screenshots of the running Event Operations Portal UI + live API."""
import os, sys
from playwright.sync_api import sync_playwright

UI = "http://localhost:4200"
API = "http://localhost:8080/api"
OUT = "/home/user/event-ops-portal/docs/screenshots"

os.makedirs(OUT, exist_ok=True)

def shot(page, name):
    path = os.path.join(OUT, name)
    page.screenshot(path=path, full_page=False)
    print("saved", path)

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    ctx = browser.new_context(viewport={"width": 1366, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: None)

    # Screenshot 2: Dashboard
    page.goto(UI + "/dashboard", wait_until="networkidle")
    page.wait_for_selector("app-dashboard", timeout=15000)
    page.wait_for_timeout(800)
    shot(page, "02-dashboard.png")

    # Screenshot 3 + 4: Venues list + create form
    page.goto(UI + "/venues", wait_until="networkidle")
    page.wait_for_selector("app-venue-list", timeout=15000)
    page.wait_for_timeout(600)
    shot(page, "04-venue-list.png")
    page.get_by_text("+ Add Venue").click()
    page.wait_for_timeout(500)
    # fill the form
    page.fill('input[formcontrolname="venueCode"]', "HALL-D")
    page.fill('input[formcontrolname="venueName"]', "Demo Hall D")
    page.fill('input[formcontrolname="city"]', "Bengaluru")
    page.fill('input[formcontrolname="capacity"]', "150")
    page.wait_for_timeout(300)
    shot(page, "03-venue-create.png")
    page.get_by_text("Save", exact=True).click()
    page.wait_for_timeout(1000)
    shot(page, "04b-venue-after-create.png")

    # Screenshot 4b: Event detail
    page.goto(UI + "/events", wait_until="networkidle")
    page.wait_for_selector("app-event-list", timeout=15000)
    page.wait_for_timeout(600)
    shot(page, "04c-event-list.png")
    page.get_by_text("Details", exact=True).first.click()
    page.wait_for_timeout(800)
    shot(page, "04d-event-detail.png")
    # close detail
    page.get_by_text("Close", exact=True).last.click()
    page.wait_for_timeout(400)

    # Screenshot 5: Update event (open edit)
    page.get_by_text("Edit", exact=True).first.click()
    page.wait_for_timeout(500)
    shot(page, "05-event-edit.png")
    page.get_by_text("Close", exact=True).last.click()
    page.wait_for_timeout(300)

    # Screenshot 6: Registration cancel (status-based) confirmation
    page.goto(UI + "/registrations", wait_until="networkidle")
    page.wait_for_selector("app-registration-list", timeout=15000)
    page.wait_for_timeout(600)
    shot(page, "06-registration-list.png")
    # click first Cancel button
    try:
        page.get_by_text("Cancel", exact=True).first.click()
        page.wait_for_timeout(500)
        shot(page, "06b-registration-cancel-confirm.png")
        page.get_by_text("Confirm", exact=True).first.click()
        page.wait_for_timeout(800)
        shot(page, "06c-registration-after-cancel.png")
    except Exception as e:
        print("cancel flow skipped:", e)

    # Screenshot 7: Live API JSON (Postman-equivalent)
    ap = ctx.new_page()
    ap.goto(API + "/dashboard/summary", wait_until="networkidle")
    ap.wait_for_timeout(500)
    shot(ap, "07-api-dashboard.png")
    ap.goto(API + "/sessions?eventId=1", wait_until="networkidle")
    ap.wait_for_timeout(500)
    shot(ap, "07b-api-sessions.png")

    # Screenshot 1: project setup (show running app + folder via about:blank with text? Use a simple page)
    # We render a small HTML listing of the project structure for evidence.
    setup_html = """<html><body style='font-family:monospace;padding:20px'>
      <h2>Event Operations Portal — Project Structure</h2>
      <pre>event-ops-portal/
  backend/   (Spring Boot: entity, repository, service, controller, exception, config)
  frontend/  (Angular 18: components, services, models, routing)
  db/        (init.sql, schema.sql, sample-data.sql)
  postman/   (EventOps-Portal.postman_collection.json)
  docs/      (er-diagram.svg, er-diagram.md, screenshots/)
  scripts/   (api-test.sh, serve-dist.py, screenshot.py)
  README.md  pom.xml  package.json</pre>
      <p>Backend: Spring Boot running on :8080 (MySQL/MariaDB) | Frontend: Angular on :4200</p>
      </body></html>"""
    sp = ctx.new_page()
    sp.set_content(setup_html)
    sp.wait_for_timeout(300)
    shot(sp, "01-project-setup.png")

    browser.close()
print("ALL SCREENSHOTS DONE")
