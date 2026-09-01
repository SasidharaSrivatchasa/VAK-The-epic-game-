"""
VAK Backend FastAPI Server Entrypoint
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.schemas import WorldInfoResponse
from app.routers import websocket

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Backend AI & Speech Streaming Engine for VAK: Lingo Quest (The Shattered Tongue)"
)

# CORS Configuration for Unity / Web Clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include WebSocket Routers
app.include_router(websocket.router)
from app.routers import theme_generator
app.include_router(theme_generator.router)

@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "ok",
        "service": settings.APP_NAME,
        "languages": {
            "ui": settings.UI_LANGUAGE,
            "native": settings.NATIVE_LANGUAGE,
            "target": settings.TARGET_LANGUAGE
        }
    }

@app.get("/v1/world/info", response_model=WorldInfoResponse, tags=["World"])
async def get_world_info():
    return WorldInfoResponse()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
