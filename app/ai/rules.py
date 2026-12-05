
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

    actions = {
        ("outdoor-equipment", "missing-accessory"):
            "Verify the order and investigate the missing accessory.",
        ("outdoor-equipment", "damaged-product"):
            "Review the reported damage and determine the appropriate resolution.",
        ("outdoor-equipment", "missing-parts"):
            "Verify the missing component numbers and assess replacement-part availability.",
        ("outdoor-equipment", "product-defect"):
            "Investigate the reported product defect and determine the appropriate resolution.",
        ("outdoor-equipment", "other"):
            "Review the reported product issue and determine the appropriate next step.",
        ("home-storage", "missing-accessory"):
            "Verify the order and investigate the missing accessory.",
        ("home-storage", "damaged-product"):
            "Review the reported damage and determine the appropriate resolution.",
        ("home-storage", "missing-parts"):
            "Verify the missing component numbers and assess replacement-part availability.",
        ("home-storage", "assembly-issue"):
            "Review the assembly problem and determine the appropriate next step.",
        ("home-storage", "product-defect"):
            "Investigate the reported product defect and determine the appropriate resolution.",
        ("home-storage", "wrong-item"):
            "Verify the order contents and investigate the incorrect item.",
        ("home-storage", "other"):
            "Review the reported product issue and determine the appropriate next step.",
    }

    return actions.get(
        (issue.product, issue.problem),
        "Review the reported issue and determine the appropriate next step.",
    )
