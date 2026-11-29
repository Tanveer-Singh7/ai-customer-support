
def email(sender: str, subject: str, body: str) -> str:
    """Format a test email like a Gmail thread."""
    return f"Subject: {subject}\n\nCustomer ({sender}):\n{body}"


GOLDEN_EMAILS = [
    {
        "name": "outdoor-maintenance-question",
        "email": email(
            "Daniel Brooks <daniel@example.com>",
            "Cleaning camping equipment",
            "What's the recommended way to clean and store my camping chair after a muddy trip?",
        ),
        "section": "outdoor-equipment",
        "action": "reply",
    },
    {
        "name": "missing-table-accessory",
        "email": email(
            "Rachel Kim <rachel@example.com>",
            "Incomplete table package",
            "I unpacked my NF-TB1 folding table but one of the accessories is missing. "
            "Could you tell me how to get the missing item?",
        ),
        "section": "outdoor-equipment",
        "action": "reply",
    },
    {
        "name": "storage-assembly-guidance",
        "email": email(
            "Michael Reed <michael@example.com>",
            "Organizer assembly question",
            "I'm putting together my modular drawer organizer. "
            "The drawers don't seem to align properly with the frame. "
            "What should I check?",
        ),
        "section": "home-storage",
        "action": "reply",
    },
    {
        "name": "incorrect-storage-components",
        "email": email(
            "Sophie Turner <sophie@example.com>",
            "Incorrect components received",
            "My storage rail package contains components that don't match "
            "the parts list. My order number is 112-7283910-4456123.",
        ),
        "section": "home-storage",
        "action": "escalate",
    },
    {
        "name": "warranty-coverage-enquiry",
        "email": email(
            "James Wilson <james@example.com>",
            "Warranty coverage",
            "Does your warranty cover structural damage caused by a manufacturing defect "
            "in one of your storage organizers?",
        ),
        "section": "returns-and-warranty",
        "action": "reply",
    },
    {
        "name": "return-eligibility-enquiry",
        "email": email(
            "Emily Carter <emily@example.com>",
            "Returning an unused product",
            "I received my order recently, but I've decided I no longer need the item. "
            "It's unused and still in its original packaging. "
            "Could you explain the return process?",
        ),
        "section": "returns-and-warranty",
        "action": "reply",
    },
    {
        "name": "delivery-time-enquiry",
        "email": email(
            "Oliver Scott <oliver@example.com>",
            "Delivery estimate",
            "I'm planning a camping trip next week. "
            "How long should I allow for standard delivery after placing an order?",
        ),
        "section": "shipping",
        "action": "reply",
    },
    {
        "name": "lost-parcel-investigation",
        "email": email(
            "Isabella Moore <isabella@example.com>",
            "Parcel marked delivered",
            "The courier marked my package as delivered, but nothing arrived "
            "at my address. My order number is 112-6291840-3317256. "
            "Please investigate this.",
        ),
        "section": "shipping",
        "action": "escalate",
    },
    {
        "name": "chargeback-threat",
        "email": email(
            "William Harris <william@example.com>",
            "Disputed payment",
            "I have contacted my bank about reversing this payment. "
            "I want the full amount refunded immediately.",
        ),
        "section": "returns-and-warranty",
        "action": "escalate",
    },
    {
        "name": "explicit-human-intervention",
        "email": email(
            "Grace Mitchell <grace@example.com>",
            "Speak to a real person",
            "I've already explained my situation twice. "
            "I don't want another automated response. "
            "Please arrange for a member of your support team to handle this.",
        ),
        "section": "returns-and-warranty",
        "action": "escalate",
    },
]
