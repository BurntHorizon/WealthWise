import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Database
    database_url: str = os.getenv("DATABASE_URL", "postgresql://postgres:password123@localhost:5432/wealthwise")

    # AI Service
    ai_service_url: str = os.getenv("AI_SERVICE_URL", "http://ai-service:8001")

    # Security
    jwt_secret_key: str = os.getenv("JWT_SECRET_KEY", "hackathon_secret_key_2024")
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7  # 7 days

    # App
    debug: bool = os.getenv("DEBUG", "true").lower() == "true"
    app_name: str = "WealthWise API"
    version: str = "1.0.0"

    class Config:
        env_file = ".env"

settings = Settings()
