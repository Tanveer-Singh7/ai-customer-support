
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StrictSchema(BaseModel):
    model_config = ConfigDict(extra="forbid")


Section = Literal[
    "outdoor-equipment",
    "home-storage",
    "returns-and-warranty",
    "shipping",
]


class Classification(StrictSchema):
    section: Section
    # language: str = Field(
    #     description="Language of the latest customer message, e.g. English"
    # )
    needs_human: bool = Field(
        description="True when an always-escalate rule applies"
    )
    reason: str = Field(
        description="One sentence explaining the classification"
    )
    acknowledgement: str = Field(
        description="Short acknowledgement to the customer in their language"
    )


class Issue(StrictSchema):
    product: Literal["outdoor-equipment", "home-storage"]
    problem: Literal[
        "missing-accessory",
        "damaged-product",
        "missing-parts",
        "assembly-issue",
        "product-defect",
        "wrong-item",
        "other",
    ]
    product_model: str | None = Field(
        description="Product model, or null if unavailable"
    )
    order_number: str | None = Field(
        description="Order number, or null if unavailable"
    )
    days_since_delivery: int | None = Field(
        description="Days since delivery, or null if unknown"
    )
    part_numbers: list[str] = Field(
        description="Part numbers of missing or damaged components; empty list if unavailable"
    )


class AgentReply(StrictSchema):
    action: Literal["reply", "escalate"]
    reply: str
    reasoning: str = Field(
        description="Brief reason for the decision, maximum between 12-15 words"
    )
    enough_information: bool
    promises_an_action: bool
    issue: Issue | None = Field(
        default=None,
        description="Extracted product issue, or null if not applicable"
    )

class Decision(StrictSchema):
    action: Literal["reply", "escalate"]
    section: Section
    reply: str
    reason: str
    proposed_action: str | None = None
