"""Serve both Nexwa previews with an optional Google Cloud Translation API key."""

import html
import json
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import URLError
from urllib.request import Request, urlopen

DIST = Path(__file__).resolve().parent / "dist"
GOOGLE_TRANSLATE = "https://translation.googleapis.com/language/translate/v2"


def translate(key, language, snippets):
    translated = []
    for offset in range(0, len(snippets), 128):
        batch = snippets[offset:offset + 128]
        payload = json.dumps({
            "q": batch, "source": "en", "target": language, "format": "text"
        }).encode()
        request = Request(GOOGLE_TRANSLATE, data=payload, headers={
            "Content-Type": "application/json", "X-Goog-Api-Key": key
        })
        with urlopen(request, timeout=15) as response:
            results = json.load(response)["data"]["translations"]
        if len(results) != len(batch):
            raise ValueError("Unexpected translation count")
        translated.extend(html.unescape(result["translatedText"]) for result in results)
    return translated


class PreviewHandler(SimpleHTTPRequestHandler):
    def json_response(self, status, body):
        encoded = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(encoded)

    def do_POST(self):
        if self.path != "/api/translate":
            return self.json_response(404, {"error": "Unknown endpoint"})
        expected_origin = "http://" + self.headers.get("Host", "")
        if self.headers.get("Origin") != expected_origin or self.headers.get_content_type() != "application/json":
            return self.json_response(403, {"error": "Use the local Nexwa preview"})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 32768:
                raise ValueError("Invalid request length")
            body = json.loads(self.rfile.read(length))
            language = body["language"]
            snippets = body["snippets"]
            if (
                not isinstance(language, str)
                or len(language) > 24
                or not re.fullmatch(r"[a-z]{2,3}(?:-[a-zA-Z0-9]+)*", language)
                or not isinstance(snippets, list)
                or not 0 < len(snippets) <= 256
                or not all(isinstance(item, str) for item in snippets)
                or sum(map(len, snippets)) > 12000
            ):
                raise ValueError("Invalid translation input")
        except (KeyError, TypeError, ValueError):
            return self.json_response(400, {"error": "Invalid translation input"})
        key = os.environ.get("GOOGLE_TRANSLATE_API_KEY")
        if not key:
            return self.json_response(503, {"error": "Google Cloud Translation is not configured"})
        try:
            result = translate(key, language, snippets)
        except (URLError, TimeoutError, ValueError, KeyError, TypeError):
            return self.json_response(502, {"error": "Google Cloud Translation unavailable"})
        self.json_response(200, {"translated": result})


if __name__ == "__main__":
    handler = partial(PreviewHandler, directory=str(DIST))
    with ThreadingHTTPServer(("127.0.0.1", 8765), handler) as server:
        print("Nexwa preview: http://127.0.0.1:8765/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
