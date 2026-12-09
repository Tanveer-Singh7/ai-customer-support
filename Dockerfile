# 1. Start with Python 3.13
FROM python:3.13-slim

# 2. Configure Python and uv
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV UV_LINK_MODE=copy

# 3. Set the working directory inside the container
WORKDIR /app

# 4. Install the same uv version used in development
RUN pip install --no-cache-dir uv==0.11.29

# 5. Copy dependency files first
COPY pyproject.toml uv.lock README.md ./

# 6. Install production dependencies using the lockfile
RUN uv sync --frozen --no-dev --no-install-project

# 7. Copy backend application code
COPY app/ ./app/

# 8. Document the port used by FastAPI
EXPOSE 8000

# 9. Start the FastAPI server
CMD ["sh", "-c", "uv run --no-sync uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

