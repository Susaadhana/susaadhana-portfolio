from datetime import datetime, timezone
from flask import Blueprint, request, session, jsonify
from werkzeug.security import check_password_hash
from app import db, limiter
from app.models import Admin, SecurityEvent
from app.services.alerts import send_security_alert

auth_bp = Blueprint("auth", __name__)

def log_event(event_type, username):
    event = SecurityEvent(event_type=event_type, username=username,
        ip_address=request.headers.get("X-Forwarded-For", request.remote_addr),
        user_agent=request.user_agent.string[:255])
    db.session.add(event)
    db.session.commit()
    return event

@auth_bp.post("/login")
@limiter.limit("5 per 15 minutes")
def login():
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))
    admin = Admin.query.filter_by(username=username).first()
    if not admin or not check_password_hash(admin.password_hash, password):
        log_event("failed_login", username[:80] or "unknown")
        send_security_alert("Portfolio admin login attempt",
            f"A failed admin login attempt occurred. Username: {username[:80] or 'unknown'}\nTime: {datetime.now(timezone.utc).isoformat()}\nIP: {request.remote_addr}")
        return jsonify({"error": "Incorrect username or password"}), 401
    session.clear()
    session["admin_id"] = admin.id
    session["admin_username"] = admin.username
    session.permanent = True
    log_event("successful_login", admin.username)
    return jsonify({"message": "Logged in", "username": admin.username})

@auth_bp.post("/logout")
def logout():
    if session.get("admin_id"):
        log_event("logout", session.get("admin_username"))
    session.clear()
    return jsonify({"message": "Logged out"})

@auth_bp.get("/me")
def me():
    if not session.get("admin_id"):
        return jsonify({"authenticated": False})
    return jsonify({"authenticated": True, "username": session.get("admin_username")})
