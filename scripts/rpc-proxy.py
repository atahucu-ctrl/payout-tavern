#!/usr/bin/env python3
"""Local HTTP -> HTTPS reverse proxy for gnokey in this VM.

gnokey ignores HTTPS_PROXY and its direct TLS dial is intercepted by the
VM egress, so point gnokey at http://127.0.0.1:26657 and this forwards
JSON-RPC calls to the Onyx testnet RPC through the env proxy (urllib
honours HTTPS_PROXY). Testnet only; no credentials handled here.
"""
import os
import sys
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

UPSTREAM = os.environ.get("GNO_RPC_UPSTREAM", "https://rpc.onyx.testnets.gno.land")
PORT = int(os.environ.get("GNO_RPC_PROXY_PORT", "26657"))


class Handler(BaseHTTPRequestHandler):
    def _forward(self, method):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        req = urllib.request.Request(
            UPSTREAM + self.path,
            data=body,
            method=method,
            headers={"Content-Type": self.headers.get("Content-Type", "application/json")},
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
                self.send_response(resp.status)
                self.send_header("Content-Type", resp.headers.get("Content-Type", "application/json"))
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
        except Exception as e:  # noqa: BLE001 - surface as 502 to gnokey
            msg = f"rpc-proxy upstream error: {e}".encode()
            self.send_response(502)
            self.send_header("Content-Length", str(len(msg)))
            self.end_headers()
            self.wfile.write(msg)

    def do_GET(self):
        self._forward("GET")

    def do_POST(self):
        self._forward("POST")

    def log_message(self, fmt, *args):
        sys.stderr.write("[rpc-proxy] " + fmt % args + "\n")


if __name__ == "__main__":
    print(f"rpc-proxy http://127.0.0.1:{PORT} -> {UPSTREAM}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
