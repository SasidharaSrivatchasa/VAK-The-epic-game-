"""
Application Configuration Settings
"""
import os
from pydantic import BaseModel

class Settings(BaseModel):
    APP_NAME: str = "VAK: Lingo Quest - Shattered Tongue API"
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Database Settings
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://vak_user:vak_password@localhost:5432/vak_db")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    CHROMADB_HOST: str = os.getenv("CHROMADB_HOST", "localhost")
    CHROMADB_PORT: int = int(os.getenv("CHROMADB_PORT", "8001"))
    
    # 3-Language Framework Configuration
    UI_LANGUAGE: str = os.getenv("DEFAULT_UI_LANG", "EN")         # English
    NATIVE_LANGUAGE: str = os.getenv("DEFAULT_NATIVE_LANG", "TE")   # Telugu
    TARGET_LANGUAGE: str = os.getenv("DEFAULT_TARGET_LANG", "JA")   # Japanese

settings = Settings()
