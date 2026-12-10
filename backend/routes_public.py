"""Public, read-only API. Only rows marked visible are returned."""
import json

from flask import Blueprint, jsonify, send_from_directory, current_app, request

from db import query_all, query_one, execute
from extensions import limiter
from flask_wtf.csrf import generate_csrf
import re
import smtplib
from email.message import EmailMessage
from config import Config

public_bp = Blueprint("public", __name__, url_prefix="/api")


def _json_list(value):
    if value is None:
        return []
    if isinstance(value, (list, dict)):
        return value
    try:
        return json.loads(value)
    except (TypeError, ValueError):
        return []


@public_bp.get("/health")
def health():
    query_one("SELECT 1 AS ok")
    return jsonify(status="ok")


@public_bp.get("/profile")
def get_profile():
    row = query_one("SELECT * FROM profile WHERE id = 1")
    if not row:
        return jsonify(profile=None)
    row["interests"] = _json_list(row.get("interests"))
    row["activities"] = _json_list(row.get("activities"))
    row.pop("updated_at", None)
    row["expected_graduation"] = row.get("expected_graduation") or ""
    return jsonify(profile=row)


@public_bp.get("/skills")
def list_skills():
    rows = query_all(
        "SELECT id, category, name, note, sort_order FROM skills "
        "WHERE is_visible = 1 ORDER BY category, sort_order, name"
    )
    grouped = {}
    for r in rows:
        grouped.setdefault(r["category"], []).append(
            {"id": r["id"], "name": r["name"], "note": r["note"]}
        )
    return jsonify(categories=[{"name": k, "skills": v} for k, v in grouped.items()])


@public_bp.get("/projects")
def list_projects():
    rows = query_all(
        "SELECT id, title, description, technologies, status, github_url, live_url, image_url "
        "FROM projects WHERE is_visible = 1 ORDER BY sort_order, id"
    )
    for r in rows:
        r["technologies"] = _json_list(r.get("technologies"))
        # Empty strings mean "not provided" so the frontend can hide the link.
        for key in ("github_url", "live_url", "image_url"):
            r[key] = r.get(key) or None
    return jsonify(projects=rows)


@public_bp.get("/journey")
def list_journey():
    rows = query_all(
        "SELECT id, title, organization, description, event_date FROM journey "
        "WHERE is_visible = 1 ORDER BY sort_order, id"
    )
    return jsonify(journey=rows)


@public_bp.get("/achievements")
def list_achievements():
    rows = query_all(
        "SELECT id, title, issuer, description, achievement_date, credential_url, certificate_file_url FROM achievements "
        "WHERE is_visible = 1 ORDER BY sort_order, id"
    )
    for row in rows:
        row["credential_url"] = row.get("credential_url") or None
        row["certificate_file_url"] = row.get("certificate_file_url") or None
    return jsonify(achievements=rows)



@public_bp.get("/certificate-files/<path:filename>")
def get_certificate_file(filename):
    """Serve uploaded public portfolio certificates."""
    from pathlib import Path
    folder = Path(current_app.root_path) / "uploads" / "certificates"
    return send_from_directory(folder, filename, as_attachment=False)


@public_bp.get("/contact/csrf")
def contact_csrf():
    return jsonify(csrf_token=generate_csrf())


@public_bp.get("/contact")
def get_contact():
    row = query_one("SELECT email, phone, whatsapp_url, github_url, linkedin_url, location FROM contact_info WHERE id=1") or {}
    # Use profile values as a sensible fallback for older records.
    profile = query_one("SELECT email, github_url, linkedin_url, location FROM profile WHERE id=1") or {}
    for key in ("email", "github_url", "linkedin_url", "location"):
        if not row.get(key): row[key] = profile.get(key, "")
    return jsonify(contact=row)


def _notify_contact_message(name, email, subject, message):
    if not (Config.SMTP_HOST and Config.SMTP_FROM and Config.CONTACT_NOTIFY_EMAIL):
        return False
    mail = EmailMessage()
    mail["Subject"] = f"Portfolio contact: {subject or 'New message'}"
    mail["From"] = Config.SMTP_FROM
    mail["To"] = Config.CONTACT_NOTIFY_EMAIL
    mail["Reply-To"] = email
    mail.set_content(f"New message from your portfolio contact form.\n\nName: {name}\nEmail: {email}\nSubject: {subject}\n\n{message}")
    try:
        with smtplib.SMTP(Config.SMTP_HOST, Config.SMTP_PORT, timeout=10) as server:
            server.starttls()
            if Config.SMTP_USER: server.login(Config.SMTP_USER, Config.SMTP_PASSWORD)
            server.send_message(mail)
        return True
    except Exception:
        current_app.logger.exception("Contact notification email could not be sent")
        return False


@public_bp.post("/contact/messages")
@limiter.limit("5 per minute; 30 per hour")
def submit_contact_message():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()[:100]
    email = str(data.get("email", "")).strip()[:190]
    subject = str(data.get("subject", "")).strip()[:180]
    message = str(data.get("message", "")).strip()
    if not name or not email or not message:
        return jsonify(error="Name, email and message are required."), 422
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify(error="Enter a valid email address."), 422
    if len(message) > 5000:
        return jsonify(error="Message must be 5,000 characters or fewer."), 422
    new_id, _ = execute("INSERT INTO contact_messages (name,email,subject,message) VALUES (%s,%s,%s,%s)", (name,email,subject,message))
    emailed = _notify_contact_message(name,email,subject,message)
    return jsonify(ok=True, id=new_id, email_notification_sent=emailed), 201
