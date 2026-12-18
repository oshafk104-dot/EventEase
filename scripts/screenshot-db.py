#!/usr/bin/env python3
"""Render live MySQL data as an HTML evidence page and screenshot it."""
import subprocess, html
from playwright.sync_api import sync_playwright

def q(sql):
    r = subprocess.run(["mysql", "-ueventuser", "-peventpass", "-h127.0.0.1",
                        "event_ops", "-e", sql, "--batch"],
                       capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.strip()]
    if not lines:
        return [], []
    header = lines[0].split("\t")
    rows = [l.split("\t") for l in lines[1:]]
    return header, rows

def table_html(sql, title):
    h, rows = q(sql)
    out = [f"<h3>{html.escape(title)}</h3><table><tr>"]
    out += [f"<th>{html.escape(c)}</th>" for c in h]
    out.append("</tr>")
    for row in rows:
        out.append("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in row) + "</tr>")
    out.append("</table>")
    return "".join(out)

h, rows = q("SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA='event_ops' AND REFERENCED_TABLE_NAME IS NOT NULL")
fk_rows = rows

page_html = f"""<html><body style="font-family:Consolas,monospace;margin:24px;background:#fff">
<h2 style="margin:0">MySQL (MariaDB) — event_ops database evidence</h2>
<p style="color:#444">SHOW TABLES → venue, event, speaker, session, registration (InnoDB) · FK relationships shown below</p>
{table_html("SELECT venue_id, venue_code, venue_name, city, capacity FROM venue", "venue (sample rows)")}
{table_html("SELECT event_id, event_code, event_name, event_type, start_date, end_date, event_status, event_capacity FROM event", "event (sample rows)")}
{table_html("SELECT speaker_id, speaker_name, organisation, expertise FROM speaker", "speaker (sample rows)")}
{table_html("SELECT session_id, event_id, venue_id, speaker_id, session_title, start_date_time, end_date_time, session_capacity FROM session", "session (sample rows — FKs event_id → event, venue_id → venue, speaker_id → speaker)")}
{table_html("SELECT registration_id, event_id, attendee_name, registration_status FROM registration", "registration (sample rows — FK event_id → event)")}
<h3>Foreign-key relationships (information_schema.KEY_COLUMN_USAGE)</h3>
<table><tr><th>TABLE_NAME</th><th>COLUMN_NAME</th><th>REFERENCED_TABLE_NAME</th><th>REFERENCED_COLUMN_NAME</th></tr>
{"".join("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>" for r in fk_rows)}
</table>
<style>table{{border-collapse:collapse;margin-bottom:18px}}td,th{{border:1px solid #999;padding:4px 10px;font-size:13px}}th{{background:#1e3a5f;color:#fff}}</style>
</body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--disable-dev-shm-usage"])
    pg = b.new_page(viewport={"width": 1366, "height": 1000})
    pg.set_content(page_html)
    pg.wait_for_timeout(300)
    pg.screenshot(path="/home/user/event-ops-portal/docs/screenshots/08-database.png", full_page=True)
    b.close()
print("saved 08-database.png")
