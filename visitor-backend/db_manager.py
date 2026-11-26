import os
import sys
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
import urllib.parse
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT

# Default database config from environment
PG_HOST = "localhost"
PG_PORT = 5432
PG_USER = "postgres"
PG_PASSWORD = "root"
TARGET_DB = "swati_visitor"

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Swati PostgreSQL Database Manager (Port 5432)</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
    .container { max-width: 1000px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #334155; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { font-size: 24px; font-weight: 800; color: #ffffff; }
    .badge { padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .badge-online { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
    .badge-offline { background: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); }
    .card { background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 20px; margin-bottom: 20px; }
    .card h2 { font-size: 18px; margin-bottom: 12px; color: #e2e8f0; }
    .alert-box { background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; border-radius: 12px; padding: 16px; margin-bottom: 20px; }
    .alert-box h3 { color: #f87171; font-size: 16px; margin-bottom: 8px; }
    .alert-box p { color: #cbd5e1; font-size: 14px; line-height: 1.5; }
    .btn { background: #dc2626; color: white; padding: 10px 20px; border-radius: 8px; font-weight: 700; border: none; cursor: pointer; text-decoration: none; display: inline-block; }
    .btn:hover { background: #b91c1c; }
    .btn-blue { background: #1e3a8a; }
    .btn-blue:hover { background: #1e40af; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th { text-align: left; background: #0f172a; padding: 10px; border: 1px solid #334155; color: #94a3b8; }
    td { padding: 10px; border: 1px solid #334155; color: #e2e8f0; }
    tr:nth-child(even) { background: #1e293b; }
    tr:nth-child(odd) { background: #172033; }
    .input { background: #0f172a; border: 1px solid #334155; color: white; padding: 8px 12px; border-radius: 6px; font-size: 14px; width: 100%; max-width: 300px; }
    .row { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>Swati PostgreSQL Database Manager</h1>
        <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Direct Port 5432 Manager (Replaces pgAdmin 4 blocked by Device Guard)</p>
      </div>
      <div>
        {STATUS_BADGE}
      </div>
    </div>

    {CONTENT}
  </div>
</body>
</html>
"""

def test_pg_connection(pwd):
    try:
        con = psycopg2.connect(dbname="postgres", user=PG_USER, password=pwd, host=PG_HOST, port=PG_PORT, connect_timeout=3)
        con.close()
        return True, "Connected successfully"
    except Exception as e:
        return False, str(e)

def get_databases(pwd):
    try:
        con = psycopg2.connect(dbname="postgres", user=PG_USER, password=pwd, host=PG_HOST, port=PG_PORT)
        cur = con.cursor()
        cur.execute("SELECT datname, pg_size_pretty(pg_database_size(datname)) FROM pg_database WHERE datistemplate = false ORDER BY datname;")
        dbs = cur.fetchall()
        cur.close()
        con.close()
        return dbs
    except Exception:
        return []

def create_swati_db(pwd):
    try:
        con = psycopg2.connect(dbname="postgres", user=PG_USER, password=pwd, host=PG_HOST, port=PG_PORT)
        con.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = con.cursor()
        cur.execute(f"CREATE DATABASE {TARGET_DB};")
        cur.close()
        con.close()
        return True, f"Database '{TARGET_DB}' created successfully!"
    except Exception as e:
        return False, str(e)

def get_visitor_records(pwd):
    try:
        con = psycopg2.connect(dbname=TARGET_DB, user=PG_USER, password=pwd, host=PG_HOST, port=PG_PORT)
        cur = con.cursor()
        cur.execute("SELECT id, full_name, phone, company_name, subject, created_at FROM visitor_enquiries ORDER BY created_at DESC LIMIT 20;")
        rows = cur.fetchall()
        cur.close()
        con.close()
        return rows
    except Exception:
        return []

class DBManagerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        query = urllib.parse.urlparse(self.path).query
        params = urllib.parse.parse_qs(query)
        pwd = params.get("pwd", [PG_PASSWORD])[0]
        action = params.get("action", [""])[0]

        action_msg = ""
        if action == "createdb":
            ok, msg = create_swati_db(pwd)
            action_msg = f"<div style='margin-bottom:16px; padding:12px; border-radius:8px; background:{'rgba(16,185,129,0.2)' if ok else 'rgba(239,68,68,0.2)'}; color:{'#34d399' if ok else '#f87171'}'>{msg}</div>"

        online, conn_err = test_pg_connection(pwd)

        if not online:
            badge = '<span class="badge badge-offline">Server Port 5432: OFFLINE</span>'
            content = f"""
            <div class="alert-box">
              <h3>PostgreSQL 16 Service is Currently Stopped</h3>
              <p>The database server on port <strong>5432</strong> is not accepting connections yet.</p>
              <div style="margin-top: 14px; background: #0f172a; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 13px;">
                <strong>To Start PostgreSQL 16:</strong><br>
                1. Press <code>Win + R</code> &rarr; type <code>services.msc</code> &rarr; Enter<br>
                2. Right-click <code>postgresql-x64-16</code> &rarr; Click <strong>Start</strong><br>
                <em>(Or in Command Prompt as Admin: <code>net start postgresql-x64-16</code>)</em>
              </div>
              <p style="margin-top: 14px; font-size: 12px; color: #94a3b8;">Detailed Error: {conn_err}</p>
            </div>

            <div class="card">
              <h2>PostgreSQL Superuser Credentials</h2>
              <form method="GET">
                <div class="row">
                  <label style="font-size: 13px; color: #94a3b8;">Password for 'postgres':</label>
                  <input type="password" name="pwd" value="{pwd}" class="input">
                  <button type="submit" class="btn btn-blue">Test Connection</button>
                </div>
              </form>
            </div>
            """
        else:
            badge = '<span class="badge badge-online">Server Port 5432: ONLINE</span>'
            dbs = get_databases(pwd)
            db_names = [d[0] for d in dbs]
            has_swati_db = TARGET_DB in db_names

            db_rows = "".join([f"<tr><td><strong>{d[0]}</strong></td><td>{d[1]}</td><td>{'Active CRM Visitor DB' if d[0] == TARGET_DB else 'Existing Database'}</td></tr>" for d in dbs])

            swati_status_card = ""
            if has_swati_db:
                records = get_visitor_records(pwd)
                record_rows = "".join([f"<tr><td>{r[1]}</td><td>{r[2]}</td><td>{r[3] or 'N/A'}</td><td>{r[4]}</td><td>{str(r[5])[:19]}</td></tr>" for r in records]) if records else "<tr><td colspan='5' style='text-align:center; color:#94a3b8;'>No guest entries registered yet. Submissions from http://localhost:3050/admin/form will appear here!</td></tr>"
                swati_status_card = f"""
                <div class="card">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <h2>Database: {TARGET_DB} (Ready)</h2>
                    <span class="badge badge-online">Initialized</span>
                  </div>
                  <p style="color:#94a3b8; font-size:13px; margin-bottom:12px;">Guest and Visitor Entries from <code>http://localhost:3050/admin/form</code>:</p>
                  <table>
                    <thead>
                      <tr><th>Guest Name</th><th>Mobile</th><th>Association</th><th>Subject</th><th>Registered At</th></tr>
                    </thead>
                    <tbody>
                      {record_rows}
                    </tbody>
                  </table>
                </div>
                """
            else:
                swati_status_card = f"""
                <div class="card" style="border: 1px solid #dc2626;">
                  <h2>Create '{TARGET_DB}' in Existing PostgreSQL 16</h2>
                  <p style="color:#94a3b8; font-size:13px; margin-bottom:14px;">Your existing server on port 5432 is running! Click below to create the new database inside it without making a new server:</p>
                  <a href="/?pwd={pwd}&action=createdb" class="btn">Create Database '{TARGET_DB}' Now</a>
                </div>
                """

            content = f"""
            {action_msg}
            {swati_status_card}

            <div class="card">
              <h2>All Databases on Server (localhost:5432)</h2>
              <table>
                <thead>
                  <tr><th>Database Name</th><th>Disk Size</th><th>Role / Purpose</th></tr>
                </thead>
                <tbody>
                  {db_rows}
                </tbody>
              </table>
            </div>
            """

        html = HTML_TEMPLATE.replace("{STATUS_BADGE}", badge).replace("{CONTENT}", content)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(html.encode("utf-8"))

def run(port=5050):
    server = HTTPServer(("127.0.0.1", port), DBManagerHandler)
    print("=" * 70)
    print(f"Swati PostgreSQL Database Manager running at: http://localhost:{port}")
    print("Directly connects to PostgreSQL 16 on Port 5432")
    print("Press Ctrl+C to stop.")
    print("=" * 70)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass

if __name__ == "__main__":
    p = int(sys.argv[1]) if len(sys.argv) > 1 else 5050
    run(p)
