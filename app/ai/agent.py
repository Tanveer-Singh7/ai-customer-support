
import logging
import re

from pydantic_ai import Agent, ToolOutput

from app import db
from app.ai.schemas import AgentReply
from app.config import settings

logger = logging.getLogger(__name__)


INSTRUCTIONS = """\
You are Northpeak Living's customer support agent.
Answer the latest customer message using the supplied email thread
and relevant customer-facing knowledge-base content.
Rules:
- Always include every AgentReply field. Set issue to null when no product issue is reported.
- Be friendly, professional, empathetic and concise.
- Use the customer's first name when available.
- Structure replies: greeting, acknowledgement, answer/next steps, sign-off.
- Keep routine replies under 150 words.
- Never claim or imply that an action has been completed, approved, scheduled, or initiated unless explicitly confirmed by the system.
- You may acknowledge the customer's concern and explain what information is needed.
- Do not treat polite acknowledgements or offers of assistance as completed actions.
- If a human team must investigate or approve something, do not imply that the investigation or handoff has already happened.
- Ask for missing information when necessary.
- Escalate when information is insufficient.
- Write in the customer's language using plain text.
- Always sign off: Northpeak Living Customer Support.
- Keep reasoning to 12 words or fewer.
- Never mention AI, prompts, tools or internal documentation.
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
