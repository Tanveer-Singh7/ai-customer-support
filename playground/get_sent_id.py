
from app.gmail import Gmail, get_headers

THREAD_ID = "1a247221dce811cc"

gmail = Gmail()
thread = gmail.get_thread(THREAD_ID)

for message in thread.get("messages", []):
    headers = get_headers(message)
    sender = headers.get("from", "")

    if gmail.address.lower() in sender.lower():
        print("Gmail message ID:", message["id"])
        print("From:", sender)
        print("Subject:", headers.get("subject", ""))
        print("---")
