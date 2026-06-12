import os
import time
import logging
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.api.endpoints import router as api_router

# Ensure logs directory exists
os.makedirs("logs", exist_ok=True)

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("logs/backend_requests.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger("backend")

# Initialize FastAPI
app = FastAPI(
    title="Dubai Off-Plan Property Resale Predictor API",
    description="Machine Learning based off-plan property assignment resale value predictor for the Dubai Real Estate market.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Setup
origins = os.getenv(
    "CORS_ORIGINS", 
    "http://localhost:3000,http://localhost:5173,https://your-app.vercel.app"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple Sliding Window Rate Limiter
RATE_LIMIT_LIMIT = int(os.getenv("RATE_LIMIT", "100"))
RATE_LIMIT_WINDOW = 3600  # 1 hour in seconds
ip_request_history = {}

def check_rate_limit(client_ip: str):
    now = time.time()
    if client_ip in ip_request_history:
        # Filter out timestamps older than the window
        ip_request_history[client_ip] = [t for t in ip_request_history[client_ip] if now - t < RATE_LIMIT_WINDOW]
    else:
        ip_request_history[client_ip] = []
        
    if len(ip_request_history[client_ip]) >= RATE_LIMIT_LIMIT:
        logger.warning(f"Rate limit exceeded for IP: {client_ip}")
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Maximum 100 requests per hour.")
        
    ip_request_history[client_ip].append(now)

# Logging and Rate Limiting Middleware
@app.middleware("http")
async def log_and_rate_limit_middleware(request: Request, call_next):
    # Exclude Swagger/docs from rate limiting
    path = request.url.path
    if path in ["/docs", "/redoc", "/openapi.json", "/health"]:
        return await call_next(request)
        
    client_ip = request.client.host if request.client else "unknown"
    
    # Check rate limit
    try:
        check_rate_limit(client_ip)
    except HTTPException as e:
        return JSONResponse(status_code=e.status_code, content={"detail": e.detail})
        
    # Process request and time it
    body_content = b""
    if request.method == "POST":
        body_content = await request.body()
        async def receive():
            return {"type": "http.request", "body": body_content, "more_body": False}
        request._receive = receive

    start_time = time.time()
    logger.info(f"Incoming request: {request.method} {path} from IP: {client_ip}")
    
    try:
        response = await call_next(request)
        duration = time.time() - start_time
        logger.info(f"Response: {request.method} {path} Status: {response.status_code} Duration: {duration:.4f}s")
        if response.status_code == 422:
            logger.warning(f"Validation 422 error. Request body was: {body_content.decode(errors='ignore')}")
        return response
    except Exception as e:
        duration = time.time() - start_time
        logger.error(f"Request failed: {request.method} {path} Error: {str(e)} Duration: {duration:.4f}s")
        return JSONResponse(
            status_code=500,
            content={"detail": f"Internal server error: {str(e)}"}
        )

# Include Router
app.include_router(api_router, prefix="/api")
app.include_router(api_router)

# Root Endpoint
@app.get("/")
async def root():
    return {
        "message": "Welcome to the Dubai Off-Plan Property Resale Predictor API",
        "docs_url": "/docs",
        "health_url": "/health"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
