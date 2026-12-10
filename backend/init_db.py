"""Create the database tables from database/schema.sql. Safe to run repeatedly.

Usage (from the backend folder):  python init_db.py
"""
from pathlib import Path

import pymysql

from config import Config

SCHEMA = Path(__file__).resolve().parent.parent / "database" / "schema.sql"


def _statements(sql_text: str):
    lines = [ln for ln in sql_text.splitlines() if not ln.strip().startswith("--")]
    return [s.strip() for s in "\n".join(lines).split(";") if s.strip()]


def main():
    conn = pymysql.connect(
        host=Config.DB_HOST, port=Config.DB_PORT, user=Config.DB_USER,
        password=Config.DB_PASSWORD, charset="utf8mb4", autocommit=True,
    )
    try:
        with conn.cursor() as cur:
            cur.execute(f"CREATE DATABASE IF NOT EXISTS `{Config.DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            cur.execute(f"USE `{Config.DB_NAME}`")
            for stmt in _statements(SCHEMA.read_text(encoding="utf-8")):
                cur.execute(stmt)
            # Idempotent migration for databases created before certificate uploads were added.
            cur.execute("SHOW COLUMNS FROM achievements LIKE 'certificate_file_url'")
            if not cur.fetchone():
                cur.execute("ALTER TABLE achievements ADD COLUMN certificate_file_url VARCHAR(255) NOT NULL DEFAULT '' AFTER credential_url")
            cur.execute("CREATE TABLE IF NOT EXISTS contact_info (id TINYINT UNSIGNED PRIMARY KEY, email VARCHAR(190) NOT NULL DEFAULT '', phone VARCHAR(40) NOT NULL DEFAULT '', whatsapp_url VARCHAR(255) NOT NULL DEFAULT '', github_url VARCHAR(255) NOT NULL DEFAULT '', linkedin_url VARCHAR(255) NOT NULL DEFAULT '', location VARCHAR(160) NOT NULL DEFAULT '', updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci")
            cur.execute("INSERT IGNORE INTO contact_info (id) VALUES (1)")
            cur.execute("CREATE TABLE IF NOT EXISTS contact_messages (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(190) NOT NULL, subject VARCHAR(180) NOT NULL DEFAULT '', message TEXT NOT NULL, status ENUM('unread','read') NOT NULL DEFAULT 'unread', created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX idx_contact_messages_status_created (status, created_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci")
        print(f"Schema applied to database '{Config.DB_NAME}'.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
