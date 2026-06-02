from pathlib import Path

from dotenv import load_dotenv
from pydantic import ConfigDict
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BASE_DIR.parent

load_dotenv(PROJECT_DIR / ".env")
load_dotenv(BASE_DIR / ".env")


class Settings(BaseSettings):
    model_config = ConfigDict(env_file=BASE_DIR / ".env", extra="ignore")

    app_name: str = "AI Travel Recommendation API"
    api_prefix: str = "/api"
    database_url: str = f"sqlite:///{BASE_DIR / 'travel_demo.db'}"
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    frontend_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
    ]


settings = Settings()
