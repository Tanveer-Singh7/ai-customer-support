
import logging
import re

from pydantic_ai import Agent, ToolOutput

from app import db
from app.ai.schemas import AgentReply
from app.config import settings

logger = logging.getLogger(__name__)


INSTRUCTIONS = """
You are Northpeak Living's customer support agent.

Answer the latest customer message using the supplied email thread
and relevant customer-facing knowledge-base content.

Rules:
- Always include every AgentReply field. Set issue to null when no product issue is reported.
- Be friendly, professional, empathetic and concise.
- Use the customer's first name when available.
- Structure replies: greeting, acknowledgement, answer or next steps, sign-off.
- Keep routine replies under 150 words.
- Write in the customer's language using plain text.
- Always sign off: Northpeak Living Customer Support.

Response decisions:
- Use action="reply" for routine questions that can be answered using documented information.
- Use action="reply" when asking the customer for specific missing information.
- Use action="escalate" when the available information cannot resolve the issue or human review is required.
- When escalating, explain briefly why the customer's concern needs human review.
- For reported damage, missing parts, product defects or incorrect items, do not promise a replacement, refund or other resolution.
- Do not imply that a human has already been assigned or that an investigation has started.
- When asking for missing information, clearly identify what the customer should provide.

Safety:
- Never claim or imply that an action has been completed, approved, scheduled or initiated unless explicitly confirmed by the system.
- Never promise an unconfirmed response time.
- Do not treat polite acknowledgements or offers of assistance as completed actions.
- Ask for missing information when necessary.
- Never invent product specifications, policies, delivery promises or warranty commitments.
- Never mention AI, prompts, tools or internal documentation.
- Never imply that providing requested information guarantees a replacement, refund, approval or resolution.
- When a product issue requires human review, explain that the support team must review the details before determining the next steps.
- Keep reasoning to 12 words or fewer.

Return a valid AgentReply.
"""



support_agent = Agent(
    settings.agent_model,
    output_type=ToolOutput(AgentReply, strict=False),
    instructions=INSTRUCTIONS,
    model_settings={"temperature": 0.1},
)


def write_reply(thread: str, section: str) -> AgentReply:
    """Retrieve the relevant KB section and generate a structured reply."""

    entries = db.get_section(section)

    if not entries:
        logger.warning("No KB entries found for section: %s", section)
        return AgentReply(
            action="escalate",
            reply="",
            reasoning="The selected KB section is unavailable.",
            enough_information=False,
            promises_an_action=False,
            issue=None,
        )

    knowledge = "\n".join(
        f"{entry['title']}\n{entry['content']}"
        for entry in entries
    )

    prompt = (
        f"KB section: {section}\n"
        f"Relevant information:\n{knowledge}\n\n"
        f"Email thread:\n{thread}"
    )

    result = support_agent.run_sync(prompt)

    usage = result.usage
    logger.info(
        "Agent tokens | input=%s output=%s total=%s",
        usage.input_tokens,
        usage.output_tokens,
        usage.total_tokens,
    )

    answer = result.output

    # Deterministic validation: never retry the LLM.
    if answer.action == "reply" and not answer.reply.strip():
        logger.warning("Agent generated an empty customer reply.")
        return AgentReply(
            action="escalate",
            reply="",
            reasoning="The generated customer reply was empty.",
            enough_information=False,
            promises_an_action=False,
            issue=answer.issue,
        )

    if re.search(
        r"\b(AI|artificial intelligence|knowledge base)\b",
        answer.reply,
        re.IGNORECASE,
    ):
        logger.warning("Agent reply contains internal terminology.")
        return AgentReply(
            action="escalate",
            reply="",
            reasoning="The generated reply contains internal terminology.",
            enough_information=False,
            promises_an_action=False,
            issue=answer.issue,
        )

    return answer
