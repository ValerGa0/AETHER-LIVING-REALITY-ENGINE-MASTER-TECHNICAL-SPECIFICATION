import http.server
import socketserver
import json
import os
import requests
from memory import AetherMemory
from orchestrator import AetherOrchestrator
from config import ALLOWED_ORIGINS

PORT = 4577
memory = AetherMemory()
orchestrator = AetherOrchestrator(memory)

class AetherHandler(http.server.BaseHTTPRequestHandler):
    def _set_headers(self, origin):
        if origin in ALLOWED_ORIGINS:
            self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-type', 'application/json')

    def do_OPTIONS(self):
        origin = self.headers.get('Origin')
        self.send_response(200)
        self._set_headers(origin)
        self.end_headers()

    def do_GET(self):
        origin = self.headers.get('Origin')
        if self.path == '/api/connection/status':
            self.send_response(200)
            self._set_headers(origin)
            self.end_headers()
            status = {
                'status': 'CONNECTED',
                'pid': os.getpid(),
                'ollama_reachable': True
            }
            self.wfile.write(json.dumps(status).encode())
        elif self.path == '/api/memory':
            self.send_response(200)
            self._set_headers(origin)
            self.end_headers()
            memories = memory.get_memories()
            self.wfile.write(json.dumps(memories).encode())
        else:
            self.send_error(404)

    def do_POST(self):
        origin = self.headers.get('Origin')
        if self.path == '/api/tasks/run':
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data)
            result = orchestrator.run_task(data.get('task', ''))
            self.send_response(200)
            self._set_headers(origin)
            self.end_headers()
            self.wfile.write(json.dumps({'result': result}).encode())
        else:
            self.send_error(404)

if __name__ == '__main__':
    with socketserver.TCPServer(('127.0.0.1', PORT), AetherHandler) as httpd:
        print(f'Serving at port {PORT}')
        httpd.serve_forever()