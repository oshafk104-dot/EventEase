#!/usr/bin/env python3
"""
Lightweight SPA static server for the built Angular app (dist/event-ops-portal).
Serves static assets and falls back to index.html for client-side routes.
Usage: python3 serve-dist.py <dist_dir> <port>
"""
import sys, os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

dist_dir = sys.argv[1] if len(sys.argv) > 1 else "dist/event-ops-portal"
port = int(sys.argv[2]) if len(sys.argv) > 2 else 4200

class SPAHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=dist_dir, **kwargs)

    def do_GET(self):
        path = self.path.split("?")[0].split("#")[0]
        file_path = os.path.join(dist_dir, path.lstrip("/"))
        if path != "/" and os.path.isfile(file_path):
            return super().do_GET()
        # SPA fallback
        self.path = "/index.html"
        return super().do_GET()

    def log_message(self, *a):
        pass

if __name__ == "__main__":
    os.makedirs(dist_dir, exist_ok=True)
    httpd = ThreadingHTTPServer(("0.0.0.0", port), SPAHandler)
    print(f"Serving {dist_dir} on http://0.0.0.0:{port}")
    httpd.serve_forever()
