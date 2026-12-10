"""Security helpers: auth decorator, security event logging and optional email alerts."""
import smtplib
import threading
from email.message import EmailMessage
from functools import wraps

from flask import current_app, jsonify, request, session

from db import execute


def login_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        if not session.get("admin_id"):
            return jsonify(error="Authentication required"), 401
        return view(*args, **kwargs)

    return wrapper


def client_ip() -> str:
    # Behind a reverse proxy, configure ProxyFix in app.py; otherwise use the socket address.
    return (request.remote_addr or "")[:45]


def log_security_event(event_type: str, username: str = "") -> None:
    execute(
        "INSERT INTO security_events (event_type, username, ip_address, user_agent) VALUES (%s, %s, %s, %s)",
        (event_type, (username or "")[:64], client_ip(), (request.user_agent.string or "")[:255]),
    )


def send_security_alert(subject: str, body: str) -> None:
    """Send an email alert in a background thread, only when SMTP is configured. Never raises."""
    cfg = current_app.config
    if not (cfg["ALERT_EMAIL_TO"] and cfg["SMTP_HOST"] and cfg["SMTP_FROM"]):
        return

    def _send():
        try:
            msg = EmailMessage()
            msg["Subject"] = f"[Portfolio security] {subject}"
            msg["From"] = cfg["SMTP_FROM"]
            msg["To"] = cfg["ALERT_EMAIL_TO"]
            msg.set_content(body)
            with smtplib.SMTP(cfg["SMTP_HOST"], cfg["SMTP_PORT"], timeout=10) as smtp:
                smtp.starttls()
                if cfg["SMTP_USER"]:
                    smtp.login(cfg["SMTP_USER"], cfg["SMTP_PASSWORD"])
                smtp.send_message(msg)
        except Exception:  # alerting must never break the request
            current_app.logger.exception("Security alert email failed")

    threading.Thread(target=_send, daemon=True).start()
