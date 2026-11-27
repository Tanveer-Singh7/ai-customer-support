
import os
from dotenv import dotenv_values
from app.config import settings

file_key = dotenv_values(".env").get("GROQ_API_KEY", "")
shell_key = os.getenv("GROQ_API_KEY", "")
settings_key = settings.groq_api_key

for name, key in [
    ("Settings", settings_key),
    (".env file", file_key),
    ("Shell environment", shell_key),
]:
    print(
        f"{name}: length={len(key)}, "
        f"starts_with_gsk={key.startswith('gsk_')}, "
        f"has_whitespace={key != key.strip()}"
    )

print("Settings matches .env:", settings_key == file_key)
print("Settings matches shell:", settings_key == shell_key)
