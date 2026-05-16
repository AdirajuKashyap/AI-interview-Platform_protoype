from pydantic_settings import BaseSettings
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    APP_NAME: str = "AI Interview Platform"
    DEBUG: bool = True
    
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:123456@localhost:5432/ai_interview_db")
    
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your_super_secret_key_here")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY")
    DISABLE_OLLAMA: bool = os.getenv("DISABLE_OLLAMA", "false").lower() == "true"
    
    UPLOAD_DIR: str = "uploads"
    
    SMTP_HOST: Optional[str] = os.getenv("SMTP_HOST")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER: Optional[str] = os.getenv("SMTP_USER")
    SMTP_PASS: Optional[str] = os.getenv("SMTP_PASS")
    
    class Config:
        case_sensitive = True

settings = Settings()