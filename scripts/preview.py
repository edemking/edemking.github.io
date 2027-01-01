"""Serve the static export in out/ the way the live host does:
/about serves about.html, and unknown paths get 404.html with a 404 status."""
import http.server
import os
import sys
from urllib.parse import unquote

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "out"))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        path = unquote(self.path.split("?", 1)[0].split("#", 1)[0])
        local = os.path.join(ROOT, path.lstrip("/"))
        if path != "/" and os.path.isfile(local.rstrip("/") + ".html"):
            self.path = path.rstrip("/") + ".html"
            return super().send_head()
        # A folder's page answers at the folder's own address, and only there:
        # the live host gives a 404 for /folder/index.html.
        if path != "/" and os.path.isfile(os.path.join(local, "index.html")):
            self.path = path.rstrip("/") + "/index.html"
            return super().send_head()
        if path != "/index.html" and path.endswith("/index.html"):
            local = ""
        if os.path.isfile(local) or (path == "/" and os.path.isfile(os.path.join(ROOT, "index.html"))):
            self.path = path
            return super().send_head()
        body = open(os.path.join(ROOT, "404.html"), "rb").read()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        return None


class Server(http.server.ThreadingHTTPServer):
    # Browsers open many connections at once; the default backlog of 5
    # drops some of them, which leaves pages half-loaded.
    request_queue_size = 128
    daemon_threads = True


if __name__ == "__main__":
    print(f"Serving out/ at http://localhost:{PORT}")
    Server(("127.0.0.1", PORT), Handler).serve_forever()
