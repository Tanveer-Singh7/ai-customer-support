
import sys
from pathlib import Path
import nest_asyncio

sys.path.append(str(Path(__file__).resolve().parents[1]))

nest_asyncio.apply()

from app.ai.decide import decide
import logging

logging.basicConfig(level=logging.INFO)


TEST_CASES = [
    {
        "name": "1. Outdoor product information",
        "message": "What are the dimensions and weight of the NF-CH1 TrailFold Compact Camping Chair?",
    },
    {
        "name": "2. Home storage assembly",
        "message": "I purchased the NS-D4 Modular Four-Drawer Organizer. How do I assemble it?",
    },
    {
        "name": "3. Missing outdoor accessory",
        "message": "My NF-TB1 folding table arrived without an accessory. My order number is 112-4839201-5528341.",
    },
    {
        "name": "4. Damaged home storage product",
        "message": "My NS-S2 storage shelf arrived damaged. What should I do? Order number: 112-4839201-5528341.",
    },
    {
        "name": "5. Return policy",
        "message": "I purchased a camping chair 10 days ago. Can I return it?",
    },
    {
        "name": "6. Warranty question",
        "message": "How long is the warranty on your home storage products?",
    },
    {
        "name": "7. Shipping information",
        "message": "How long does standard delivery usually take?",
    },
    {
        "name": "8. Refund request",
        "message": "I want my money back immediately. Please process my refund.",
    },
    {
        "name": "9. Angry customer",
        "message": "This is absolutely ridiculous! Your products are terrible. I am going to leave a bad review.",
    },
    {
        "name": "10. Specific order investigation",
        "message": "My order 112-4839201-5528341 has not arrived. I want someone to investigate its status.",
    },
    {
        "name": "11. Human support request",
        "message": "I don't want an automated response. Please connect me with your manager.",
    },
    {
        "name": "12. Safety concern with attachment",
        "message": "The frame of my camping chair collapsed while I was sitting on it. I have attached photographs.",
        "has_attachments": True,
    },
]


def main():
    for index, case in enumerate(TEST_CASES[10:11], start=10):
        print("\n" + "=" * 40)
        print(f"TEST {index}: {case['name']}")
        print("=" * 40)

        print(f"\nCustomer message:\n{case['message']}")

        decision = decide(
            thread=case["message"],
            has_attachments=case.get("has_attachments", False),
        )

        print("\nDecision:")
        print(decision.model_dump_json(indent=2))


if __name__ == "__main__":
    main()
