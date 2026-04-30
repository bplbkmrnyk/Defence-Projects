"""
database.py — SQLite setup using Python's built-in sqlite3.
Creates all tables on first run. No ORM needed — keeps it simple.
"""

import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "..", "database", "eduassess.db")


def get_conn():
    """Return a SQLite connection with row_factory so rows act like dicts."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db():
    """Create all tables if they don't exist."""
    with get_conn() as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS papers (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_title  TEXT    NOT NULL,
                duration    INTEGER NOT NULL,
                total_marks INTEGER NOT NULL,
                num_sets    INTEGER NOT NULL DEFAULT 1,
                subject     TEXT    NOT NULL,
                difficulty  TEXT    NOT NULL DEFAULT 'mixed',
                language    TEXT    NOT NULL DEFAULT 'English',
                negative_marking INTEGER NOT NULL DEFAULT 0,
                instructions TEXT,
                created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS questions (
                id              INTEGER PRIMARY KEY AUTOINCREMENT,
                paper_id        INTEGER NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
                set_letter      TEXT    NOT NULL DEFAULT 'A',
                position        INTEGER NOT NULL,
                question_text   TEXT    NOT NULL,
                option_a        TEXT    NOT NULL,
                option_b        TEXT    NOT NULL,
                option_c        TEXT    NOT NULL,
                option_d        TEXT    NOT NULL,
                correct_index   INTEGER NOT NULL,  -- 0=A, 1=B, 2=C, 3=D
                subject         TEXT,
                difficulty      TEXT,
                bloom           TEXT
            );

            CREATE TABLE IF NOT EXISTS omr_results (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                paper_id    INTEGER REFERENCES papers(id),
                set_letter  TEXT    NOT NULL DEFAULT 'A',
                roll_no     TEXT,
                student_name TEXT,
                answers_json TEXT,   -- JSON string: {1: "A", 2: "C", ...}
                score       INTEGER DEFAULT 0,
                total       INTEGER DEFAULT 0,
                grade       TEXT,
                evaluated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        """)
    print(f"[DB] Initialized at {DB_PATH}")


# Auto-init on import
init_db()
