
from app.ai.schemas import Issue

# Steps that require additional information from the customer.
CUSTOMER_STEPS = {"ask-details"}


def resolve_issue(issue: Issue) -> str:
    """Determine the next step for a reported issue."""

    if not issue.order_number:
        return "ask-details"

    return next_step(issue)


def next_step(issue: Issue) -> str:
    """Map reported product problems to a support action."""

    if issue.product == "outdoor-equipment":
        if issue.problem in {
            "missing-accessory",
            "damaged-product",
            "missing-parts",
            "product-defect",
            "other",
        }:
            return "escalate"

    if issue.product == "home-storage":
        if issue.problem in {
            "missing-parts",
            "damaged-product",
            "assembly-issue",
            "product-defect",
            "wrong-item",
            "other",
        }:
            return "escalate"

    # Unknown or unsupported issues require human review.
    return "escalate"
