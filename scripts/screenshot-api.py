#!/usr/bin/env python3
"""Render Postman-style API evidence: request + response for GET/POST/PUT/PATCH/DELETE."""
import json, subprocess, html
from playwright.sync_api import sync_playwright

API = "http://localhost:8080/api"

def curl(method, path, body=None):
    cmd = ["curl", "-s", "-w", "\n%{http_code}", "-X", method, API + path]
    if body:
        cmd += ["-H", "Content-Type: application/json", "-d", json.dumps(body)]
    out = subprocess.run(cmd, capture_output=True, text=True).stdout
    body_txt, code = out.rsplit("\n", 1)
    return code, body_txt

def fmt(txt):
    try:
        return json.dumps(json.loads(txt), indent=2)
    except Exception:
        return txt

# 1. GET venue
c1, b1 = curl("GET", "/venues")
# 2. POST venue
post_body = {"venueCode": "POST-TEST", "venueName": "Postman Evidence Hall", "address": "Test Addr",
             "city": "Chennai", "capacity": 40, "facilities": "WiFi"}
c2, b2 = curl("POST", "/venues", post_body)
new_id = None
try:
    new_id = json.loads(b2)["venueId"]
except Exception:
    pass
# 3. PUT venue
put_body = dict(post_body, venueName="Postman Evidence Hall (Updated)")
c3, b3 = curl("PUT", f"/venues/{new_id}", put_body) if new_id else ("-", "{}")
# 4. PATCH registration cancel
c4, b4 = curl("PATCH", "/registrations/5/cancel")
# 5. DELETE the test venue (cleanup + delete evidence)
c5, b5 = curl("DELETE", f"/venues/{new_id}") if new_id else ("-", "{}")

def block(method, path, code, req, resp, accent):
    req_txt = html.escape(json.dumps(req, indent=2)) if req else "—"
    return f"""
    <div class="req">
      <div class="head"><span class="m" style="background:{accent}">{method}</span>
        <span class="url">{html.escape(API + path)}</span>
        <span class="status">{code}</span></div>
      {f'<div class="lbl">Request body</div><pre>{req_txt}</pre>' if req else ''}
      <div class="lbl">Response body</div><pre>{html.escape(fmt(resp))}</pre>
    </div>"""

page_html = f"""<html><body style="font-family:'Segoe UI',Arial,sans-serif;margin:24px;background:#fff">
<h2 style="margin-bottom:4px">Event Operations Portal — REST API evidence</h2>
<p style="color:#555;margin-top:0">Same requests as Postman collection <code>postman/EventOps-Portal.postman_collection.json</code> · live Spring Boot on :8080</p>
{block("GET", "/venues", c1, None, b1, "#2e7d32")}
{block("POST", "/venues", c2, post_body, b2, "#1565c0")}
{block("PUT", f"/venues/{new_id}", c3, put_body, b3, "#6a1b9a")}
{block("PATCH", "/registrations/5/cancel", c4, None, b4, "#ef6c00")}
{block("DELETE", f"/venues/{new_id}", c5, None, b5, "#c62828")}
<style>
 .req{{border:1px solid #ccc;border-radius:8px;margin:14px 0;padding:12px}}
 .head{{display:flex;align-items:center;gap:10px}}
 .m{{color:#fff;border-radius:4px;padding:2px 10px;font-weight:700;font-size:13px}}
 .url{{font-family:monospace;font-size:14px}}
 .status{{margin-left:auto;font-weight:700;background:#e8f5e9;border:1px solid #4caf50;border-radius:4px;padding:2px 8px}}
 .lbl{{margin-top:10px;font-size:12px;color:#666;text-transform:uppercase}}
 pre{{background:#f6f8fa;border:1px solid #e1e4e8;border-radius:6px;padding:10px;font-size:12px;white-space:pre-wrap;max-height:260px;overflow:auto}}
</style></body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1200, "height": 900})
    pg.set_content(page_html)
    pg.wait_for_timeout(300)
    pg.screenshot(path="/home/user/event-ops-portal/docs/screenshots/07c-postman-api-evidence.png", full_page=True)
    b.close()
print("saved 07c-postman-api-evidence.png")
