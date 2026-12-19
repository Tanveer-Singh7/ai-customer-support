
import logging
from email.utils import parseaddr

from app import db
from app.ai.decide import decide
from app.gmail import (
    ESCALATED_LABEL,
    PROCESSED_LABEL,
    Gmail,
    format_thread,
    get_body,
    get_headers,
    has_attachments,
)
from app.guards import skip_reason

logger = logging.getLogger(__name__)

MAX_ATTEMPTS = 2


def add_label_safely(
    gmail: Gmail,
    message_id: str,
    label: str,
) -> None:
    """Log Gmail label failures without undoing completed processing."""
    try:
        gmail.add_label(message_id, label)
    except Exception:
        logger.exception(
            "Could not add Gmail label %s to message %s",
            label,
            message_id,
        )


def handle_message(gmail: Gmail, message_id: str) -> None:
    event = db.start_event(message_id, MAX_ATTEMPTS)

    if event is None:
        # Another worker currently owns this event.
        return

    if event.get("completed"):
        # Processing is already complete. Only retry the Gmail label.
        add_label_safely(gmail, message_id, PROCESSED_LABEL)
        return

    if event.get("terminal"):
        add_label_safely(gmail, message_id, ESCALATED_LABEL)
        add_label_safely(gmail, message_id, PROCESSED_LABEL)
        return

    try:
        previous_result = db.get_event_result(event["id"])
        send_state = (
            previous_result.get("send_state")
            if previous_result
            else None
        )

        if send_state == "pending":
            handle_uncertain_send(
                gmail,
                message_id,
                event["id"],
                previous_result,
            )
            return

        if send_state == "sent":
            recover_confirmed_send(
                gmail,
                message_id,
                event["id"],
                previous_result,
            )
            return

        status, result = process(
            gmail,
            message_id,
            event["id"],
        )

        # Persist completion before attempting the processed label.
        db.finish_event(event["id"], status, result)

    except Exception as error:
        try:
            db.fail_event(
                event["id"], 
                f"Processing failed: {type(error).__name__}",
            )
        except Exception:
            logger.exception(
                "Could not mark event %s as failed",
                event["id"],
            )

        logger.error(
            "Message processing failed. Event ID: %s. Error type: %s",
            event["id"],
            type(error).__name__
        )

        if event["attempts"] >= MAX_ATTEMPTS:
            add_label_safely(gmail, message_id, ESCALATED_LABEL)
            add_label_safely(gmail, message_id, PROCESSED_LABEL)

        raise

    logger.info(
        "Message %s completed with status=%s",
        message_id,
        status,
    )

    # A label failure must never turn a completed event into a failed event.
    add_label_safely(gmail, message_id, PROCESSED_LABEL)


def handle_uncertain_send(
    gmail: Gmail,
    message_id: str,
    event_id: int,
    previous_result: dict,
) -> None:
    """Do not resend when Gmail's previous send outcome is uncertain."""

    ticket_id = previous_result["ticket_id"]
    decision = previous_result["decision"]

    db.update_ticket(
        ticket_id,
        "escalated",
        decision.get("section"),
        decision.get("proposed_action"),
    )

    # This label must succeed before marking the event complete.
    gmail.add_label(message_id, ESCALATED_LABEL)

    db.finish_event(
        event_id,
        "skipped",
        {
            "reason": (
                "Previous Gmail send outcome is uncertain; "
                "human review required."
            ),
            "send_state": "uncertain",
        },
    )

    # Safe after completion: failure here must not trigger a retry of the send.
    add_label_safely(gmail, message_id, PROCESSED_LABEL)

    logger.warning(
        "Message %s escalated because its previous send outcome is uncertain",
        message_id,
    )


def recover_confirmed_send(
    gmail: Gmail,
    message_id: str,
    event_id: int,
    previous_result: dict,
) -> None:
    """Complete database persistence without sending the reply again."""

    ticket_id = previous_result["ticket_id"]
    decision = previous_result["decision"]
    sent_message_id = previous_result["sent_message_id"]
    reply = previous_result.get("reply") or decision["reply"]

    db.save_message(
        ticket_id,
        sent_message_id,
        "out",
        gmail.address,
        reply,
    )

    if decision["action"] == "escalate":
        db.update_ticket(
            ticket_id,
            "escalated",
            decision.get("section"),
            decision.get("proposed_action"),
        )
        # Keep this before finish_event so recovery can retry if it fails.
        gmail.add_label(message_id, ESCALATED_LABEL)
    else:
        db.update_ticket(
            ticket_id,
            "answered",
            decision.get("section"),
        )

    db.finish_event(event_id, "processed", decision)

    # The reply is confirmed and persisted. Never resend because this label fails.
    add_label_safely(gmail, message_id, PROCESSED_LABEL)

    logger.info(
        "Recovered confirmed Gmail send for message %s without resending",
        message_id,
    )


def process(
    gmail: Gmail,
    message_id: str,
    event_id: int,
) -> tuple[str, dict]:
    message = gmail.get_message(message_id)
    headers = get_headers(message)

    reason = skip_reason(message, headers, gmail.address)
    if reason:
        return "skipped", {"reason": reason}

    sender = parseaddr(headers.get("from", ""))[1]

    ticket_id = db.upsert_ticket(
        message["threadId"],
        sender,
        headers.get("subject", ""),
    )

    db.save_message(
        ticket_id,
        message_id,
        "in",
        sender,
        get_body(message),
    )

    thread = gmail.get_thread(message["threadId"])

    if gmail.is_escalated(thread):
        # A colleague owns this thread until they remove the needs-human label.
        return "skipped", {"reason": "thread is escalated"}

    decision = decide(
        format_thread(thread, gmail.address),
        has_attachments(message),
    )

    decision_data = decision.model_dump()

    # Record send intent before making the external Gmail API call.
    db.mark_send_pending(
        event_id,
        ticket_id,
        decision_data,
        decision.reply,
    )

    sent = gmail.send_reply(message, decision.reply)

    # Record Gmail confirmation before saving the outgoing message.
    db.mark_send_sent(event_id, sent["id"])

    db.save_message(
        ticket_id,
        sent["id"],
        "out",
        gmail.address,
        decision.reply,
    )

    if decision.action == "escalate":
        gmail.add_label(message_id, ESCALATED_LABEL)

        db.update_ticket(
            ticket_id,
            "escalated",
            decision.section,
            decision.proposed_action,
        )
    else:
        db.update_ticket(
            ticket_id,
            "answered",
            decision.section,
        )

    return "processed", decision_data
