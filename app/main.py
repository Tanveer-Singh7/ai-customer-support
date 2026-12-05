import secrets

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from pydantic import BaseModel, Field

from app.config import settings
from app.db import(
    list_events,
    list_knowledge_base,
    list_messages,
    list_tickets,
    update_knowledge_base_entry,
)


app = FastAPI(title="AI-Customer-Support")
security = HTTPBasic()

def authenticate(credentials: HTTPBasicCredentials = Depends(security)):
    if not settings.dashboard_password:
        raise HTTPException(
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Dashboard authentication is not configured.",
        )

    username_ok = secrets.compare_digest(
        credentials.username.encode("utf-8"),
        settings.dashboard_username.encode("utf-8"),
    )

    password_ok = secrets.compare_digest(
        credentials.password.encode("utf-8"),
        settings.dashboard_password.encode("utf-8"),
    )

    if not (username_ok and password_ok):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"www.Authenticate":"Basic"},
        )
    return credentials.username

class KnowledgeBaseUpdate(BaseModel):
    title: str = Field(min_length=1)
    content:str = Field(min_length=1)

@app.get("/health")
def health():
    return {"status": 1}

@app.get("/api/login")
def login(_: str = Depends(authenticate)):
    return {"authenticate":True}

@app.get("/api/events")
def get_events(_:str = Depends(authenticate)):
    return list_events()

@app.get("/api/tickets")
def get_events(_:str = Depends(authenticate)):
    return list_tickets()

@app.get("/api/tickets/{ticket_id}/messages")
def get_ticket_messages(
    ticket_id: int,
    _: str = Depends(authenticate),
):
    return list_messages(ticket_id)

@app.get("/api/knowledge-base")
def get_knowledge_base(_:str=Depends(authenticate)):
    return list_knowledge_base()

@app.put("/api/knowledge-base/{entry_id}")
def edit_knowledge_base(
    entry_id:int,
    payload:KnowledgeBaseUpdate,
    _:str=Depends(authenticate),
):
    updated = update_knowledge_base_entry(
        entry_id=entry_id,
        title=payload.title.strip(),
        content=payload.content.strip(),
    )

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail ="Knowledge base entry not found",
        )

    return updated

@app.post("/api/poll")
def manual_poll(_:str=Depends(authenticate)):
    from app.poller import poll_once

    processed_count = poll_once()

    return {
        "status": "completed",
        "messages_found": processed_count,
    }