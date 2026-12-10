"""Create or update an admin account. The password is typed at a hidden prompt and stored only as a bcrypt hash.

Usage (from the backend folder):  python create_admin.py <username>
"""
import getpass
import sys

import bcrypt
import pymysql

from config import Config


def main():
    if len(sys.argv) != 2 or not sys.argv[1].strip():
        sys.exit("Usage: python create_admin.py <username>")
    username = sys.argv[1].strip()[:64]

    password = getpass.getpass("New admin password (min 12 characters): ")
    if len(password) < 12:
        sys.exit("Password must be at least 12 characters.")
    if password != getpass.getpass("Repeat password: "):
        sys.exit("Passwords do not match.")

    password_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt(12)).decode()
    conn = pymysql.connect(
        host=Config.DB_HOST, port=Config.DB_PORT, user=Config.DB_USER, password=Config.DB_PASSWORD,
        database=Config.DB_NAME, charset="utf8mb4", autocommit=True,
    )
    try:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO admins (username, password_hash) VALUES (%s, %s) "
                "ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)",
                (username, password_hash),
            )
        print(f"Admin '{username}' saved.")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
