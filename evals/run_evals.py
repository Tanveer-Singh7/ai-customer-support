
import logging
import time
from collections import deque
from dataclasses import dataclass

from pydantic_evals import Case, Dataset
from pydantic_evals.evaluators import Evaluator, EvaluatorContext

from app.ai.decide import decide
from app.ai.schemas import Decision
from evals.golden_emails import GOLDEN_EMAILS


MAX_TOKENS_PER_MINUTE = 6500
RESERVED_TOKENS_PER_CASE = 3000
WINDOW_SECONDS = 60

usage_events = deque()


class TokenUsageHandler(logging.Handler):
    """Capture actual token usage from existing pipeline logs."""

    def emit(self, record):
        if isinstance(record.args, tuple) and len(record.args) == 3:
            try:
                total_tokens = int(record.args[2])
                usage_events.append((time.monotonic(), total_tokens))
            except (TypeError, ValueError):
                pass


def wait_for_token_budget():
    """Wait until sufficient token budget is available."""

    while True:
        now = time.monotonic()

        while usage_events and now - usage_events[0][0] >= WINDOW_SECONDS:
            usage_events.popleft()

        current_usage = sum(tokens for _, tokens in usage_events)

        if current_usage + RESERVED_TOKENS_PER_CASE <= MAX_TOKENS_PER_MINUTE:
            return

        wait_time = max(
            1,
            WINDOW_SECONDS - (now - usage_events[0][0]) + 1,
        )

        print(f"Token budget reached. Waiting {wait_time:.0f}s...")
        time.sleep(wait_time)


@dataclass
class SectionMatches(Evaluator):
    def evaluate(self, ctx: EvaluatorContext) -> bool:
        return ctx.output.section == ctx.expected_output["section"]


@dataclass
class ActionMatches(Evaluator):
    def evaluate(self, ctx: EvaluatorContext) -> bool:
        return ctx.output.action == ctx.expected_output["action"]


def run_pipeline(email: str) -> Decision:
    wait_for_token_budget()
    return decide(email)


dataset = Dataset(
    name="northpeak-golden-emails",
    cases=[
        Case(
            name=case["name"],
            inputs=case["email"],
            expected_output={
                "section": case["section"],
                "action": case["action"],
            },
        )
        for case in GOLDEN_EMAILS
    ],
    evaluators=[
        SectionMatches(),
        ActionMatches(),
    ],
)


if __name__ == "__main__":
    handler = TokenUsageHandler()
    handler.setLevel(logging.INFO)

    loggers = [
        logging.getLogger("app.ai.classifier"),
        logging.getLogger("app.ai.agent"),
    ]

    for logger in loggers:
        logger.addHandler(handler)

    try:
        report = dataset.evaluate_sync(
            run_pipeline,
            max_concurrency=1,
        )

        report.print(
            include_input=False,
            include_output=True,
            include_durations=False,
        )

    finally:
        for logger in loggers:
            logger.removeHandler(handler)
