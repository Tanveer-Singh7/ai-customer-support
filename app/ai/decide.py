
import logging

from pydantic_ai.exceptions import ModelRequestRejectedError

from app.ai.agent import write_reply
from app.ai.classifier import classify
from app.ai.rules import CUSTOMER_STEPS, resolve_issue
from app.ai.schemas import Decision

logger = logging.getLogger(__name__)


def decide(thread: str, has_attachments: bool = False) -> Decision:
    """Run the AI steps for one email thread. The models propose, this function decides."""

    classification = classify(thread)

    def fallback_acknowledgement() -> str:
        return (
            "Thank you for contacting Northpeak Living. "
            "We're sorry to hear about the issue. "
            "Our support team needs to review the details "
            "before we can confirm the appropriate next steps. "
            "Northpeak Living Customer Support"
        )

    def escalate(
        reason: str,
        proposed_action: str | None = None,
        reply: str | None = None,
    ) -> Decision:
        customer_reply = (
            reply.strip()
            if reply and reply.strip()
            else fallback_acknowledgement()
        )

        return Decision(
            action="escalate",
            section=classification.section,
            reply=customer_reply,
            reason=reason,
            proposed_action=proposed_action,
        )

    # These checks happen before the agent is called.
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
        return escalate("The agent response could not be validated")

    # Never send a response that promises an unconfirmed action.
    if answer.promises_an_action:
        proposed_action = (
            resolve_issue(answer.issue)
            if answer.issue
            else None
        )

        if proposed_action in CUSTOMER_STEPS:
            proposed_action = None


        return escalate(
            "The generated reply promises an unconfirmed action",
            proposed_action=proposed_action,
    )

    if answer.action == "escalate":
        return escalate(
            answer.reasoning,
            reply=answer.reply,
        )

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
            # reply=answer.reply,
        )

    if not answer.enough_information:
        return escalate(
            "The available knowledge does not answer this question"
        )

    return Decision(
        action="reply",
        section=classification.section,
        reply=answer.reply,
        reason=answer.reasoning,
        proposed_action=None,
    )
