#!/usr/bin/env python3
"""Screenshot 1: project setup — real `find` tree + key config file excerpts."""
import subprocess, html
from playwright.sync_api import sync_playwright

ROOT = "/home/user/event-ops-portal"

tree = subprocess.run(
    f"cd {ROOT} && find . -type f | grep -v node_modules | grep -v dist | grep -v target | grep -v .angular | sort",
    shell=True, capture_output=True, text=True).stdout

pom_head = subprocess.run(f"head -40 {ROOT}/backend/pom.xml", shell=True, capture_output=True, text=True).stdout
pkg = subprocess.run(f"cat {ROOT}/frontend/package.json", shell=True, capture_output=True, text=True).stdout

def esc(t):
    return html.escape(t.strip())

page_html = f"""<html><body style="font-family:'Segoe UI',Arial,sans-serif;margin:24px;background:#fff">
<h2 style="margin-bottom:2px">Event Operations Portal — Project Setup</h2>
<p style="color:#555;margin-top:0">Angular 18 frontend + Spring Boot backend + MySQL (MariaDB) schema + Postman collection + docs</p>
<div style="display:flex;gap:24px;align-items:flex-start">
  <div style="flex:1">
    <div class="lbl">Project structure (find . -type f)</div>
    <pre class="box">{esc(tree)}</pre>
  </div>
  <div style="flex:1">
    <div class="lbl">backend/pom.xml (Spring Boot 2.7, Java 11)</div>
    <pre class="box">{esc(pom_head)}</pre>
    <div class="lbl">frontend/package.json (Angular 18)</div>
    <pre class="box">{esc(pkg)}</pre>
  </div>
</div>
<p style="color:#333"><b>Running:</b> Spring Boot JAR on :8080 (MySQL <code>event_ops</code>) · Angular UI served on :4200 calling <code>http://localhost:8080/api</code></p>
<style>
 .lbl{{font-size:12px;color:#666;text-transform:uppercase;margin:10px 0 4px}}
 .box{{background:#f6f8fa;border:1px solid #e1e4e8;border-radius:6px;padding:10px;font-size:11px;white-space:pre-wrap;max-height:none;overflow:auto}}
</style></body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1366, "height": 950})
    pg.set_content(page_html)
    pg.wait_for_timeout(300)
    pg.screenshot(path=f"{ROOT}/docs/screenshots/01-project-setup.png", full_page=True)
    b.close()
print("saved 01-project-setup.png")
