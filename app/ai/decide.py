
from app.ai.agent import write_reply
from app.ai.classifier import classify
from app.ai.rules import CUSTOMER_STEPS, resolve_issue
from app.ai.schemas import Decision

import logging
from pydantic_ai.exceptions import ModelRequestRejectedError

logger = logging.getLogger(__name__)

def decide(thread: str, has_attachments: bool = False) -> Decision:
    """Run the AI steps for one email thread. The models propose, this function decides."""

    classification = classify(thread)

    def escalate(reason: str, proposed_action: str | None = None) -> Decision:
        return Decision(
            action="escalate",
            section=classification.section,
            reply=classification.acknowledgement,
            reason=reason,
            proposed_action=proposed_action,
        )

    if has_attachments:
        return escalate("The email has attachments")

    if classification.needs_human:
        return escalate(classification.reason)

    try:
        answer = write_reply(thread, classification.section)
    except ModelRequestRejectedError:
        logger.exception(
            "Agent response parsing failed. Escalating to human support."
        )
        return escalate("The AI response could not be validated")

    if answer.action == "escalate":
        return escalate(answer.reasoning)

    if answer.promises_an_action:
        return escalate("The reply promises an action")

    proposed_action = None

    if answer.issue:
        step = resolve_issue(answer.issue)

        if step in CUSTOMER_STEPS:
            return Decision(
                action="reply",
                section=classification.section,
                reply=answer.reply,
                reason=answer.reasoning,
                proposed_action=step,
            )

        return escalate(
            f"Next step: {step}",
            proposed_action=step,
        )

    if not answer.enough_information:
        return escalate("The knowledge base does not answer this")

    return Decision(
        action="reply",
        section=classification.section,
        reply=answer.reply,
        reason=answer.reasoning,
        proposed_action=proposed_action,
    )