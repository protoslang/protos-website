#!/usr/bin/env python3
"""Local stand-in for the ingress (development only).

Serves the website (127.0.0.1:18080) and the playground (127.0.0.1:18081)
from one origin, http://127.0.0.1:18090, as Traefik does in production.
"""

import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SKIPPED = {"connection", "transfer-encoding", "content-length"}


class Proxy(BaseHTTPRequestHandler):
    def forward(self):
        port = 18081 if self.path.startswith("/api/playground/") else 18080
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        headers = {k: v for k, v in self.headers.items() if k.lower() not in SKIPPED}
        try:
            upstream = http.client.HTTPConnection("127.0.0.1", port, timeout=30)
            upstream.request(self.command, self.path, body, headers)
            response = upstream.getresponse()
            content = response.read()
            upstream.close()
        except OSError:
            self.send_error(502)
            return
        self.send_response(response.status)
        for name, value in response.getheaders():
            if name.lower() not in SKIPPED:
                self.send_header(name, value)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    do_GET = do_POST = forward


print("http://127.0.0.1:18090/playground/", flush=True)
ThreadingHTTPServer(("127.0.0.1", 18090), Proxy).serve_forever()
