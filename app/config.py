from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load your api keys

load_dotenv()

class Settings(BaseSettings):
    google_client_id: str
    google_client_secret: str
    google_refresh_token: str
    database_url: str
    allowed_customer_emails: set[str]
    frontend_origin: str | None = None
    llm_provider: str = "groq"
    classifier_model: str = "groq:openai/gpt-oss-20b"
    # agent_model: str = "groq:openai/gpt-oss-20b"
    agent_model: str = "groq:openai/gpt-oss-120b"
    groq_api_key: str
    gemini_api_key: str | None = None
    poll_interval_seconds: int = 60
    supabase_url: str
    admin_user_id: str
    dashboard_username: str = ""
    dashboard_password: str = ""


settings = Settings()