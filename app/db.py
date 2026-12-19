
import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

from app.config import settings


MAX_EVENT_ATTEMPTS = 2
EVENT_STALE_MINUTES = 5


def connect() -> psycopg.Connection:
    return psycopg.connect(
        settings.database_url,
        autocommit=True,
        row_factory=dict_row,
    )

def get_app_setting(key: str, default=None):
    with connect() as conn:
        row = conn.execute(
            """
            SELECT value
            FROM app_settings
            WHERE key = %s
            """,
            (key,),
        ).fetchone()

        return row["value" if row else default]

def set_app_setting(key: str, value):
    with connect() as conn:
        row = conn.execute(
            """
            INSERT INTO app_settings(key, value)
            VALUES (%s, %s)
            ON CONFLICT (key)
            DO UPDATE SET
                VALUE = EXCLUDED.value,
                updated_at = now()
            RETURNING value
            """,
            (key, Jsonb(value)),
        ).fetchone()

        return row["value"]

def start_event(
    gmail_message_id: str,
    max_attempts: int = MAX_EVENT_ATTEMPTS,
) -> dict | None:
    """Claim a new, failed, or stale event."""

    with connect() as conn:
        with conn.transaction():
            row = conn.execute(
                """
                INSERT INTO events (gmail_message_id)
                VALUES (%s)

                ON CONFLICT (gmail_message_id) DO UPDATE
                SET attempts = events.attempts + 1,
                    status = 'processing',
                    error = NULL,
                    updated_at = now()

                WHERE events.attempts < %s
                  AND (
                    events.status = 'failed'
                    OR (
                        events.status = 'processing'
                        AND events.updated_at <
                            now() - (%s * interval '1 minute')
                    )
                  )

                RETURNING id, attempts
                """,
                (gmail_message_id, max_attempts, EVENT_STALE_MINUTES),
            ).fetchone()

            if row:
                return row

            existing = conn.execute(
                """
                SELECT id, attempts, status,
                       updated_at < now() -
                       (%s * interval '1 minute') AS stale
                FROM events
                WHERE gmail_message_id = %s
                FOR UPDATE
                """,
                (EVENT_STALE_MINUTES, gmail_message_id),
            ).fetchone()

            if existing is None:
                return None

            if existing["status"] in ("processed", "skipped"):
                return {
                    "id": existing["id"],
                    "attempts": existing["attempts"],
                    "completed": True,
                }

            terminal = (
                existing["attempts"] >= max_attempts
                and (
                    existing["status"] == "failed"
                    or (
                        existing["status"] == "processing"
                        and existing["stale"]
                    )
                )
            )

            if terminal:
                conn.execute(
                    """
                    UPDATE events
                    SET status = 'failed',
                        error = 'Retry limit reached',
                        updated_at = now()
                    WHERE id = %s
                    """,
                    (existing["id"],),
                )

                return {
                    "id": existing["id"],
                    "attempts": existing["attempts"],
                    "terminal": True,
                }

            return None


def finish_event(event_id: int, status: str, result: dict) -> None:
    with connect() as conn:
        conn.execute(
            """
            UPDATE events
            SET status = %s,
                result = %s,
                processed_at = now(),
                updated_at = now()
            WHERE id = %s
            """,
            (status, Jsonb(result), event_id),
        )


def fail_event(event_id: int, error: str) -> None:
    with connect() as conn:
        conn.execute(
            """
            UPDATE events
            SET status = 'failed',
                error = %s,
                updated_at = now()
            WHERE id = %s
            """,
            (error, event_id),
        )


def upsert_ticket(
    gmail_thread_id: str,
    customer_email: str,
    subject: str,
) -> int:
    with connect() as conn:
        row = conn.execute(
            """
            INSERT INTO tickets (
                gmail_thread_id,
                customer_email,
                subject
            )
            VALUES (%s, %s, %s)

            ON CONFLICT (gmail_thread_id)
            DO UPDATE SET updated_at = now()

            RETURNING id
            """,
            (gmail_thread_id, customer_email, subject),
        ).fetchone()

        return row["id"]


def update_ticket(
    ticket_id: int,
    status: str,
    category: str | None = None,
    proposed_action: str | None = None,
) -> None:
    with connect() as conn:
        conn.execute(
            """
            UPDATE tickets
            SET status = %s,
                category = COALESCE(%s, category),
                proposed_action = COALESCE(%s, proposed_action),
                updated_at = now()
            WHERE id = %s
            """,
            (status, category, proposed_action, ticket_id),
        )


def save_message(
    ticket_id: int,
    gmail_message_id: str,
    direction: str,
    from_address: str,
    body: str,
) -> None:
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO messages (
                ticket_id,
                gmail_message_id,
                direction,
                from_address,
                body
            )
            VALUES (%s, %s, %s, %s, %s)

            ON CONFLICT (gmail_message_id) DO NOTHING
            """,
            (ticket_id, gmail_message_id, direction, from_address, body),
        )


def list_sections() -> list[str]:
    with connect() as conn:
        rows = conn.execute(
            """
            SELECT DISTINCT section
            FROM knowledge_base
            ORDER BY section
            """
        ).fetchall()

        return [row["section"] for row in rows]


def get_section(section: str) -> list[dict]:
    with connect() as conn:
        return conn.execute(
            """
            SELECT title, content
            FROM knowledge_base
            WHERE section = %s
            ORDER BY id
            """,
            (section,),
        ).fetchall()


def list_events(limit: int = 100) -> list[dict]:
    with connect() as conn:
        return conn.execute(
            """
            SELECT id, status, attempts, created_at, processed_at
            FROM events
            ORDER BY created_at DESC
            LIMIT %s
            """,
            (limit,),
        ).fetchall()


def list_tickets(limit: int = 100) -> list[dict]:
    with connect() as conn:
        return conn.execute(
            """
            SELECT id, customer_email, subject,
                   category, status, proposed_action,
                   created_at, updated_at
            FROM tickets
            ORDER BY updated_at DESC
            LIMIT %s
            """,
            (limit,),
        ).fetchall()


def list_messages(ticket_id: int) -> list[dict]:
    with connect() as conn:
        return conn.execute(
            """
            SELECT id, ticket_id, direction,
                   from_address, body, created_at
            FROM messages
            WHERE ticket_id = %s
            ORDER BY created_at ASC
            """,
            (ticket_id,),
        ).fetchall()


def list_knowledge_base() -> list[dict]:
    with connect() as conn:
        return conn.execute(
            """
            SELECT id, section, title, content, updated_at
            FROM knowledge_base
            ORDER BY section, id
            """
        ).fetchall()


def update_knowledge_base_entry(
    entry_id: int,
    title: str,
    content: str,
) -> dict | None:
    with connect() as conn:
        return conn.execute(
            """
            UPDATE knowledge_base
            SET title = %s,
                content = %s,
                updated_at = now()
            WHERE id = %s
            RETURNING id, section, title, content, updated_at
            """,
            (title, content, entry_id),
        ).fetchone()


def get_event_result(event_id: int) -> dict | None:
    with connect() as conn:
        row = conn.execute(
            "SELECT result FROM events WHERE id = %s",
            (event_id,),
        ).fetchone()

        return row["result"] if row else None



def mark_send_pending(
    event_id: int,
    ticket_id: int,
    decision: dict,
    reply: str,
) -> None:
    """Persist send intent before calling Gmail."""

    payload = {
        "send_state": "pending",
        "ticket_id": ticket_id,
        "decision": decision,
    }

    with connect() as conn:
        conn.execute(
            """
            UPDATE events
            SET result = %s,
                updated_at = now()
            WHERE id = %s
            """,
            (Jsonb(payload), event_id),
        )


def mark_send_sent(event_id: int, sent_message_id: str) -> None:
    """Record Gmail's confirmation so retries never resend."""

    with connect() as conn:
        conn.execute(
            """
            UPDATE events
            SET result = COALESCE(result, '{}'::jsonb)
                         || jsonb_build_object(
                             'send_state', 'sent',
                             'sent_message_id', %s::text
                         ),
                updated_at = now()
            WHERE id = %s
            """,
            (sent_message_id, event_id),
        )
