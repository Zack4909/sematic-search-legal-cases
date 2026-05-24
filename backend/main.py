from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx, os
from dotenv import load_dotenv

load_dotenv()
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY")
ALLOWED_ORIGINS = [os.getenv("FRONTEND_ORIGIN", "https://Zack4909.github.io")]

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=ALLOWED_ORIGINS, allow_methods=["POST","GET"], allow_headers=["Content-Type"])

ALLOWED_PREFIXES = ("You are a semantic embedding engine","You are a precise legal analyst")

@app.get("/health")
def health():
    return {"status": "ok", "key_loaded": bool(ANTHROPIC_API_KEY)}

@app.post("/api/messages")
async def proxy(request: Request):
    if not ANTHROPIC_API_KEY:
        raise HTTPException(500, "ANTHROPIC_API_KEY not set")
    body = await request.json()
    if not any(body.get("system","").startswith(p) for p in ALLOWED_PREFIXES):
        raise HTTPException(403, "Unauthorized")
    async with httpx.AsyncClient(timeout=60) as client:
        r = await client.post("https://api.anthropic.com/v1/messages",
            headers={"x-api-key": ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json"},
            json=body)
    return JSONResponse(r.json(), status_code=r.status_code)
