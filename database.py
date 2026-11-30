"""SQLite persistence for the NammaVoice local prototype."""
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / "database.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Create the complaints table and add fields missing from older teammate builds."""
    conn = get_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            description TEXT NOT NULL,
            category TEXT,
            language TEXT,
            location TEXT,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    existing = {row["name"] for row in conn.execute("PRAGMA table_info(complaints)").fetchall()}
    migrations = {
        "urgency": "TEXT DEFAULT 'medium'",
        "photo_name": "TEXT",
        "photo_path": "TEXT",
        "evidence_status": "TEXT DEFAULT 'none'",
        "needs_manual_review": "INTEGER DEFAULT 1",
        "submitted_from": "TEXT",
        "resolved_at": "TIMESTAMP",
    }
    for column, definition in migrations.items():
        if column not in existing:
            conn.execute(f"ALTER TABLE complaints ADD COLUMN {column} {definition}")

    # Normalize status values written by the earlier backend version.
    conn.execute(
        """UPDATE complaints SET status = CASE
             WHEN lower(status) IN ('in progress', 'in_progress', 'progress') THEN 'progress'
             WHEN lower(status) = 'resolved' THEN 'resolved'
             ELSE 'pending' END"""
    )
    conn.commit()
    conn.close()
