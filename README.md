# AI Customer Support Automation

An AI-powered customer support application that automates incoming email handling using Gmail, large language models, and a knowledge base.

The application classifies customer queries, generates context-aware responses, and escalates cases that require human intervention. It uses Supabase PostgreSQL for persistence and provides a React dashboard to monitor support activity.


## Features

- **Email integration:** Connects to Gmail using OAuth 2.0.
- **AI-powered classification:** Categorizes incoming customer emails.
- **Automated responses:** Generates replies using an LLM and the organization's knowledge base.
- **Human escalation:** Routes cases requiring human attention for manual handling.
- **Email tracking:** Tracks processed emails and support activity.
- **Persistent storage:** Stores events, tickets, messages, and knowledge-base entries in Supabase PostgreSQL.
- **Admin dashboard:** React-based interface for monitoring tickets, events, and knowledge-base content.
- **Authentication:** HTTP Basic authentication for protected dashboard API endpoints.
- **Docker support:** Containerized backend for consistent development and deployment.

## Architecture

```text
                 Customer Email
                       |
                       v
                 Gmail Inbox
                       |
                       v
              Gmail Integration
                       |
                       v
                Email Poller
                       |
                       v
               AI Processing
                       |
              +--------+--------+
              |                 |
              v                 v
         Classifier        Knowledge Base
              |                 |
              +--------+--------+
                       |
                       v
                AI Response
                       |
                 Safety Checks
                       |
              +--------+--------+
              |                 |
              v                 v
          Send Reply       Human Escalation
              |                 |
              +--------+--------+
                       |
                       v
                Supabase DB
                       |
                       v
               React Dashboard
```

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| AI framework | Pydantic AI |
| LLM provider | Groq |
| Email integration | Gmail API, OAuth 2.0 |
| Database | Supabase PostgreSQL |
| Frontend | React, Vite |
| Containerization | Docker |
| Dependency management | uv |

## Project Structure

```text
ai-customer-support/
├── app/
│   ├── ai/
│   │   ├── agent.py
│   │   ├── classifier.py
│   │   ├── decide.py
│   │   ├── rules.py
│   │   └── schemas.py
│   ├── config.py
│   ├── db.py
│   ├── gmail.py
│   ├── guards.py
│   ├── main.py
│   ├── pipeline.py
│   └── poller.py
├── frontend/
├── knowledge_base/
├── scripts/
├── supabase/
├── Dockerfile
├── .dockerignore
├── pyproject.toml
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.13+
- uv
- Node.js and npm
- Docker
- A Supabase project
- Gmail API OAuth credentials
- Groq API key

### Backend Setup

Clone the repository:

```bash
git clone https://github.com/Tanveer-Singh7/ai-customer-support
cd ai-customer-support
```

Install dependencies:

```bash
uv sync
```

Create a `.env` file in the project root and configure the required environment variables.

Start the FastAPI application:

```bash
uv run uvicorn app.main:app --reload
```

The API will be available at:

```text
http://localhost:8000
```

Health check:

```text
http://localhost:8000/health
```

### Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Configure the frontend to communicate with your backend API.

## Environment Variables

Create a `.env` file in the backend project root.

| Variable | Description |
|---|---|
| `GOOGLE_CLIENT_ID` | Gmail OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Gmail OAuth client secret |
| `GOOGLE_REFRESH_TOKEN` | Gmail OAuth refresh token |
| `DATABASE_URL` | Supabase PostgreSQL connection URL |
| `GROQ_API_KEY` | Groq API key |
| `LLM_PROVIDER` | LLM provider |
| `CLASSIFIER_MODEL` | Model used for email classification |
| `AGENT_MODEL` | Model used for response generation |
| `DASHBOARD_USERNAME` | Dashboard API username |
| `DASHBOARD_PASSWORD` | Dashboard API password |
| `POLL_INTERVAL_SECONDS` | Email polling interval |
| `GEMINI_API_KEY` | Optional Gemini API key |


## Docker

Build the backend image:

```bash
docker build -t ai-customer-support-api .
```

Run the container:

```bash
docker run -d \
  --name customer-support-api \
  -p 8000:8000 \
  --env-file .env \
  ai-customer-support-api
```

View container logs:

```bash
docker logs customer-support-api
```

Stop the container:

```bash
docker stop customer-support-api
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Application health check |
| POST | `/api/login` | Dashboard authentication |
| GET | `/api/events` | Retrieve processing events |
| GET | `/api/tickets` | Retrieve support tickets |
| GET | `/api/tickets/{ticket_id}/messages` | Retrieve ticket messages |
| GET | `/api/knowledge-base` | Retrieve knowledge-base entries |
| PUT | `/api/knowledge-base/{entry_id}` | Update a knowledge-base entry |
| POST | `/api/poll` | Trigger an inbox polling cycle |

Protected endpoints require authentication.

## Deployment

The deployment architecture uses:

- Dockerized FastAPI backend.
- React frontend hosted separately.
- Supabase PostgreSQL for persistence.
- Scheduled polling for inbox processing.


## License
This project is proprietary and is not licensed for reuse, modification, or redistribution without prior written permission from the author. All rights reserved.

---

**Built as a portfolio project to explore practical AI automation, backend engineering, database integration, and containerized deployment.**