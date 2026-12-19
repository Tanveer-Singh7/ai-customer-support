import logging
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
import jwt
from jwt import PyJWKClient

from app.config import settings
from app.db import (
    list_events,
    list_knowledge_base,
    list_messages,
    list_tickets,
    update_knowledge_base_entry,
    get_app_setting,
    set_app_setting,
)

app = FastAPI(title="AI-Customer-Support")
logger = logging
security = HTTPBearer(auto_error=False)

SUPABASE_ISSUER = f"{settings.supabase_url.rstrip('/')}/auth/v1"

jwks_client = PyJWKClient(
    f"{SUPABASE_ISSUER}/.well-known/jwks.json"
)

if settings.frontend_origin:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT"],
        allow_headers=["Authorization", "Content-Type"],
    )

def authenticate(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    token = credentials.credentials

    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token)

        claims = jwt.decode(
            token,
            signing_key.key,
            algorithms=["ES256"],
            audience="authenticated",
            issuer=SUPABASE_ISSUER,
        )

    except (jwt.InvalidTokenError, jwt.PyJWKClientError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
        )

    if claims.get("sub") != settings.admin_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )

    return claims


class KnowledgeBaseUpdate(BaseModel):
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)

class PrivacySettingsUpdate(BaseModel):
    hide_customer_emails: bool

@app.get("/health")
def health():
    return {"status": 1}


@app.get("/api/events")
def get_events(_: dict = Depends(authenticate)):
    return list_events()


@app.get("/api/tickets")
def get_tickets(_: dict = Depends(authenticate)):
    tickets = list_tickets()
    hide_emails = get_app_setting("hide_customer_emails", True)

    if hide_emails: 
        for ticket in tickets:
            ticket["customer_email"] = "Customer"

    return tickets


@app.get("/api/tickets/{ticket_id}/messages")
def get_ticket_messages(
    ticket_id: int,
    _: dict = Depends(authenticate),
):

    messages = list_messages(ticket_id)
    hide_emails = get_app_setting("hide_customer_emails", True)

    if hide_emails: 
        for message in messages:
            if message["direction"] == "in":
                message["from_address"] = "Customer"
            else:
                message["from_address"] = "Northpeak"

    return messages
        


@app.get("/api/knowledge-base")
def get_knowledge_base(_: dict = Depends(authenticate)):
    return list_knowledge_base()


@app.put("/api/knowledge-base/{entry_id}")
def edit_knowledge_base(
    entry_id: int,
    payload: KnowledgeBaseUpdate,
    _: dict = Depends(authenticate),
):
    updated = update_knowledge_base_entry(
        entry_id=entry_id,
        title=payload.title.strip(),
        content=payload.content.strip(),
    )

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Knowledge base entry not found",
        )

    return updated


@app.get("/api/admin/settings")
def get_admin_settings(_: dict = Depends(authenticate)):
    return {
        "hide_customer_emails": get_app_setting(
            "hide_customer_emails",
            True,
        )
    }

@app.put("/api/admin/settings/privacy")
def update_privacy_settings(
    payload: PrivacySettingsUpdate,
    _: dict = Depends(authenticate),
):
    return {
        "hide_customer_emails": set_app_setting(
            "hide_customer_emails",
            payload.hide_customer_emails,
        )
    }


@app.post("/api/poll")
def manual_poll(_: dict = Depends(authenticate)):
    from app.poller import poll_once

    processed_count = poll_once()

    return {
        "status": "completed",
        "messages_found": processed_count,
    }