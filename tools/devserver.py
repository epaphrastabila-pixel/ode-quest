#!/usr/bin/env python3
"""Dev server: serves the game and accepts the self-test report (POST /__report),
which it writes to the file given as the 2nd argument. Usage: devserver.py PORT REPORT_FILE"""
import http.server, sys, functools, os

PORT, REPORT = int(sys.argv[1]), sys.argv[2]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != '/__report':
            self.send_error(404); return
        body = self.rfile.read(int(self.headers.get('Content-Length', 0)))
        with open(REPORT, 'wb') as f: f.write(body)
        self.send_response(204); self.end_headers()
    def log_message(self, *a): pass

http.server.ThreadingHTTPServer(('127.0.0.1', PORT), functools.partial(H, directory=ROOT)).serve_forever()
