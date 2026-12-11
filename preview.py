"""Serve dist/ locally for previewing the AriVeya Global site."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parent / "dist"


class PreviewHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Always serve the latest files while editing.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    handler = partial(PreviewHandler, directory=str(DIST))
    with ThreadingHTTPServer(("127.0.0.1", 8765), handler) as server:
        print("AriVeya preview: http://127.0.0.1:8765/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
