import json, os, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
from dotenv import load_dotenv

load_dotenv()
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_URL = "https://api.anthropic.com/v1/messages"
ALLOWED_ORIGINS = {"http://localhost:5173","http://127.0.0.1:5173",os.getenv("FRONTEND_ORIGIN","https://Zack4909.github.io")}
ALLOWED_PREFIXES = ("You are a semantic embedding engine","You are a precise legal analyst")

class Handler(BaseHTTPRequestHandler):
    def log_message(self, f, *a): print(f"  {a[0]} {a[1]}")
    def cors(self):
        o = self.headers.get("Origin","")
        self.send_header("Access-Control-Allow-Origin", o if o in ALLOWED_ORIGINS else "http://localhost:5173")
        self.send_header("Access-Control-Allow-Methods","POST,GET,OPTIONS")
        self.send_header("Access-Control-Allow-Headers","Content-Type")
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def do_GET(self):
        self._j(200,{"status":"ok","key_loaded":bool(ANTHROPIC_API_KEY)}) if self.path=="/health" else self._j(404,{"error":"not found"})
    def do_POST(self):
        if self.path!="/api/messages": return self._j(404,{"error":"not found"})
        if not ANTHROPIC_API_KEY: return self._j(500,{"error":"ANTHROPIC_API_KEY not set"})
        body=json.loads(self.rfile.read(int(self.headers.get("Content-Length",0))))
        if not any(body.get("system","").startswith(p) for p in ALLOWED_PREFIXES): return self._j(403,{"error":"Unauthorized"})
        req=urllib.request.Request(ANTHROPIC_URL,data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-api-key":ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"},method="POST")
        try:
            with urllib.request.urlopen(req,timeout=60) as r: self._j(200,json.loads(r.read()))
        except urllib.error.HTTPError as e: self._j(e.code,{"error":e.read().decode()})
        except Exception as e: self._j(500,{"error":str(e)})
    def _j(self,code,data):
        b=json.dumps(data).encode(); self.send_response(code)
        self.send_header("Content-Type","application/json"); self.send_header("Content-Length",len(b)); self.cors(); self.end_headers(); self.wfile.write(b)

if __name__=="__main__":
    port=int(os.getenv("PORT",8000))
    print(f"✓ Backend running on http://localhost:{port}")
    print(f"  Key loaded: {'yes' if ANTHROPIC_API_KEY else 'NO — check .env'}")
    HTTPServer(("0.0.0.0",port),Handler).serve_forever()
