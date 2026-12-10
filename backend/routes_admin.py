"""Private admin API. Every mutating route is CSRF-protected (Flask-WTF) and every route except login requires a session."""
import json
import re
import uuid
from pathlib import Path

import bcrypt
from flask import Blueprint, jsonify, request, session, current_app
from flask_wtf.csrf import generate_csrf

from config import Config
from db import execute, query_all, query_one
from extensions import limiter
from security import client_ip, log_security_event, login_required, send_security_alert
from validators import validate_profile, validate_project, validate_skill
from werkzeug.utils import secure_filename

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

# Hash used when the username is unknown, so response timing does not reveal valid usernames.
_DUMMY_HASH = bcrypt.hashpw(b"not-a-real-password", bcrypt.gensalt(12))


def _body():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return None
    return data


def _invalid(errors):
    return jsonify(error="Validation failed", fields=errors), 422


def _no_body():
    return jsonify(error="A JSON object body is required"), 400


# ---- Auth -------------------------------------------------------------------

@admin_bp.get("/csrf")
def csrf_token():
    return jsonify(csrf_token=generate_csrf())


@admin_bp.post("/login")
@limiter.limit(Config.LOGIN_LIMIT)
def login():
    data = _body()
    if data is None:
        return _no_body()
    username = str(data.get("username", "")).strip()[:64]
    password = str(data.get("password", ""))[:256]

    admin = query_one("SELECT id, username, password_hash FROM admins WHERE username = %s", (username,))
    stored = admin["password_hash"].encode() if admin else _DUMMY_HASH
    valid = bcrypt.checkpw(password.encode(), stored) if password else False

    if not admin or not valid:
        log_security_event("login_failed", username)
        send_security_alert(
            "Failed admin login",
            f"A failed admin login attempt was recorded.\nUsername tried: {username or '(empty)'}\nIP: {client_ip()}",
        )
        return jsonify(error="Invalid username or password"), 401

    session.clear()  # prevents session fixation
    session.permanent = True
    session["admin_id"] = admin["id"]
    session["admin_username"] = admin["username"]
    execute("UPDATE admins SET last_login_at = CURRENT_TIMESTAMP WHERE id = %s", (admin["id"],))
    log_security_event("login_success", admin["username"])
    return jsonify(ok=True, username=admin["username"])


@admin_bp.post("/logout")
@login_required
def logout():
    log_security_event("logout", session.get("admin_username", ""))
    session.clear()
    return jsonify(ok=True)


@admin_bp.get("/me")
def me():
    if not session.get("admin_id"):
        return jsonify(authenticated=False)
    return jsonify(authenticated=True, username=session.get("admin_username"))


# ---- Profile ----------------------------------------------------------------

@admin_bp.put("/profile")
@login_required
def update_profile():
    data = _body()
    if data is None:
        return _no_body()
    cleaned, errors = validate_profile(data)
    if errors:
        return _invalid(errors)
    if not cleaned:
        return jsonify(error="No fields to update"), 400
    for key in ("interests", "activities"):
        if key in cleaned:
            cleaned[key] = json.dumps(cleaned[key])
    assignments = ", ".join(f"{k} = %s" for k in cleaned)
    # Column names come from the validator's fixed whitelist, never from user input; values are parameterised.
    execute(f"UPDATE profile SET {assignments} WHERE id = 1", tuple(cleaned.values()))
    return jsonify(ok=True)


# ---- Skills -----------------------------------------------------------------

@admin_bp.get("/skills")
@login_required
def admin_list_skills():
    return jsonify(skills=query_all("SELECT * FROM skills ORDER BY category, sort_order, name"))


@admin_bp.post("/skills")
@login_required
def create_skill():
    data = _body()
    if data is None:
        return _no_body()
    cleaned, errors = validate_skill(data)
    if errors:
        return _invalid(errors)
    new_id, _ = execute(
        "INSERT INTO skills (category, name, note, sort_order, is_visible) VALUES (%s, %s, %s, %s, %s)",
        (cleaned["category"], cleaned["name"], cleaned["note"], cleaned["sort_order"], cleaned["is_visible"]),
    )
    return jsonify(ok=True, id=new_id), 201


@admin_bp.put("/skills/<int:skill_id>")
@login_required
def update_skill(skill_id):
    data = _body()
    if data is None:
        return _no_body()
    cleaned, errors = validate_skill(data)
    if errors:
        return _invalid(errors)
    _, rowcount = execute(
        "UPDATE skills SET category=%s, name=%s, note=%s, sort_order=%s, is_visible=%s WHERE id=%s",
        (cleaned["category"], cleaned["name"], cleaned["note"], cleaned["sort_order"], cleaned["is_visible"], skill_id),
    )
    if rowcount == 0 and not query_one("SELECT id FROM skills WHERE id=%s", (skill_id,)):
        return jsonify(error="Skill not found"), 404
    return jsonify(ok=True)


@admin_bp.delete("/skills/<int:skill_id>")
@login_required
def delete_skill(skill_id):
    _, rowcount = execute("DELETE FROM skills WHERE id=%s", (skill_id,))
    if rowcount == 0:
        return jsonify(error="Skill not found"), 404
    return jsonify(ok=True)


# ---- Projects ---------------------------------------------------------------

def _project_row(cleaned):
    return (
        cleaned["title"], cleaned["description"], json.dumps(cleaned["technologies"]), cleaned.get("status", ""),
        cleaned["github_url"], cleaned["live_url"], cleaned["image_url"], cleaned["sort_order"], cleaned["is_visible"],
    )


@admin_bp.get("/projects")
@login_required
def admin_list_projects():
    return jsonify(projects=query_all("SELECT * FROM projects ORDER BY sort_order, id"))


@admin_bp.post("/projects")
@login_required
def create_project():
    data = _body()
    if data is None:
        return _no_body()
    cleaned, errors = validate_project(data)
    if errors:
        return _invalid(errors)
    new_id, _ = execute(
        "INSERT INTO projects (title, description, technologies, status, github_url, live_url, image_url, "
        "sort_order, is_visible) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        _project_row(cleaned),
    )
    return jsonify(ok=True, id=new_id), 201


@admin_bp.put("/projects/<int:project_id>")
@login_required
def update_project(project_id):
    data = _body()
    if data is None:
        return _no_body()
    cleaned, errors = validate_project(data)
    if errors:
        return _invalid(errors)
    _, rowcount = execute(
        "UPDATE projects SET title=%s, description=%s, technologies=%s, status=%s, github_url=%s, "
        "live_url=%s, image_url=%s, sort_order=%s, is_visible=%s WHERE id=%s",
        _project_row(cleaned) + (project_id,),
    )
    if rowcount == 0 and not query_one("SELECT id FROM projects WHERE id=%s", (project_id,)):
        return jsonify(error="Project not found"), 404
    return jsonify(ok=True)


@admin_bp.delete("/projects/<int:project_id>")
@login_required
def delete_project(project_id):
    _, rowcount = execute("DELETE FROM projects WHERE id=%s", (project_id,))
    if rowcount == 0:
        return jsonify(error="Project not found"), 404
    return jsonify(ok=True)


# ---- Security monitoring ----------------------------------------------------

@admin_bp.get("/security-events")
@login_required
def security_events():
    rows = query_all(
        "SELECT id, event_type, username, ip_address, created_at FROM security_events "
        "ORDER BY created_at DESC, id DESC LIMIT 100"
    )
    return jsonify(events=rows)


# ---- Journey and achievements ----------------------------------------------

def _validate_portfolio_entry(data, kind):
    """Validate the small, fixed field sets used by journey and achievement records."""
    from validators import _str, _optional_url
    fields = {
        "journey": (("title", 140, True), ("organization", 160, False), ("description", 2000, False), ("event_date", 40, False)),
        "achievements": (("title", 140, True), ("issuer", 160, False), ("description", 2000, False), ("achievement_date", 40, False)),
    }[kind]
    cleaned, errors = {}, {}
    for key, limit, required in fields:
        value, err = _str(data, key, limit, required)
        if err: errors[key] = err
        else: cleaned[key] = value
    if kind == "achievements":
        url, err = _optional_url(data, "credential_url")
        if err: errors["credential_url"] = err
        else: cleaned["credential_url"] = url
    try: cleaned["sort_order"] = int(data.get("sort_order", 0))
    except (TypeError, ValueError): errors["sort_order"] = "sort_order must be a whole number"
    visible_value = data.get("is_visible", True)
    visible = str(visible_value).strip().lower() not in {"0", "false", "off", "no", ""}
    cleaned["is_visible"] = 1 if visible else 0
    return cleaned, errors

def _achievement_form_data():
    """Read JSON or multipart form data for an achievement, safely storing an optional certificate."""
    if request.content_type and request.content_type.startswith("multipart/form-data"):
        data = request.form.to_dict()
    else:
        data = _body() or {}
    uploaded = request.files.get("certificate_file")
    if uploaded and uploaded.filename:
        original = secure_filename(uploaded.filename)
        extension = Path(original).suffix.lower()
        allowed = {".pdf", ".png", ".jpg", ".jpeg", ".webp"}
        if extension not in allowed:
            return None, "Certificate must be PDF, PNG, JPG, JPEG or WEBP."
        folder = Path(current_app.root_path) / "uploads" / "certificates"
        folder.mkdir(parents=True, exist_ok=True)
        filename = f"{uuid.uuid4().hex}{extension}"
        uploaded.save(folder / filename)
        data["certificate_file_url"] = f"/api/certificate-files/{filename}"
    return data, None


def _entry_routes(kind, table, id_name):
    def list_entries():
        return jsonify(**{kind: query_all(f"SELECT * FROM {table} ORDER BY sort_order, id")})
    list_entries.__name__ = f"admin_list_{kind}"
    admin_bp.get(f"/{kind}")(login_required(list_entries))

    def create_entry():
        if kind == "achievements":
            data, upload_error = _achievement_form_data()
            if upload_error: return jsonify(error=upload_error), 400
        else:
            data = _body()
        if data is None: return _no_body()
        cleaned, errors = _validate_portfolio_entry(data, kind)
        if errors: return _invalid(errors)
        if kind == "achievements":
            cleaned["certificate_file_url"] = data.get("certificate_file_url", "")
        columns = list(cleaned.keys())
        sql = f"INSERT INTO {table} ({', '.join(columns)}) VALUES ({', '.join(['%s'] * len(columns))})"
        new_id, _ = execute(sql, tuple(cleaned.values()))
        return jsonify(ok=True, id=new_id), 201
    create_entry.__name__ = f"admin_create_{kind}"
    admin_bp.post(f"/{kind}")(login_required(create_entry))

    def update_entry(entry_id):
        if kind == "achievements":
            data, upload_error = _achievement_form_data()
            if upload_error: return jsonify(error=upload_error), 400
        else:
            data = _body()
        if data is None: return _no_body()
        cleaned, errors = _validate_portfolio_entry(data, kind)
        if errors: return _invalid(errors)
        if kind == "achievements":
            cleaned["certificate_file_url"] = data.get("certificate_file_url", "")
        assignments = ', '.join(f"{key}=%s" for key in cleaned)
        _, count = execute(f"UPDATE {table} SET {assignments} WHERE id=%s", tuple(cleaned.values()) + (entry_id,))
        if count == 0 and not query_one(f"SELECT id FROM {table} WHERE id=%s", (entry_id,)):
            return jsonify(error="Entry not found"), 404
        return jsonify(ok=True)
    update_entry.__name__ = f"admin_update_{kind}"
    admin_bp.put(f"/{kind}/<int:entry_id>")(login_required(update_entry))

    def delete_entry(entry_id):
        _, count = execute(f"DELETE FROM {table} WHERE id=%s", (entry_id,))
        if count == 0: return jsonify(error="Entry not found"), 404
        return jsonify(ok=True)
    delete_entry.__name__ = f"admin_delete_{kind}"
    admin_bp.delete(f"/{kind}/<int:entry_id>")(login_required(delete_entry))

_entry_routes("journey", "journey", "journey_id")
_entry_routes("achievements", "achievements", "achievement_id")


# ---- Contact information and inbox -----------------------------------------

@admin_bp.get("/contact")
@login_required
def admin_get_contact():
    row = query_one("SELECT * FROM contact_info WHERE id=1") or {"id": 1}
    return jsonify(contact=row)


@admin_bp.put("/contact")
@login_required
def admin_update_contact():
    data = _body()
    if data is None: return _no_body()
    from validators import _str, _optional_url
    cleaned, errors = {}, {}
    for key, limit in (("email",190),("phone",40),("location",160)):
        value, err = _str(data, key, limit, False)
        if err: errors[key] = err
        else: cleaned[key] = value
    for key in ("whatsapp_url", "github_url", "linkedin_url"):
        value, err = _optional_url(data, key)
        if err: errors[key] = err
        else: cleaned[key] = value
    if cleaned.get("email") and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", cleaned["email"]):
        errors["email"] = "Enter a valid email address."
    if errors: return _invalid(errors)
    assignments = ", ".join(f"{key}=%s" for key in cleaned)
    execute(f"UPDATE contact_info SET {assignments} WHERE id=1", tuple(cleaned.values()))
    return jsonify(ok=True)


@admin_bp.get("/contact/messages")
@login_required
def admin_contact_messages():
    rows = query_all("SELECT id,name,email,subject,message,status,created_at FROM contact_messages ORDER BY created_at DESC,id DESC LIMIT 250")
    return jsonify(messages=rows)


@admin_bp.patch("/contact/messages/<int:message_id>")
@login_required
def admin_update_contact_message(message_id):
    data = _body() or {}
    status = data.get("status")
    if status not in ("read", "unread"): return jsonify(error="Status must be read or unread."), 422
    _, count = execute("UPDATE contact_messages SET status=%s WHERE id=%s", (status,message_id))
    if count == 0 and not query_one("SELECT id FROM contact_messages WHERE id=%s", (message_id,)):
        return jsonify(error="Message not found."), 404
    return jsonify(ok=True)


@admin_bp.delete("/contact/messages/<int:message_id>")
@login_required
def admin_delete_contact_message(message_id):
    _, count = execute("DELETE FROM contact_messages WHERE id=%s", (message_id,))
    if count == 0: return jsonify(error="Message not found."), 404
    return jsonify(ok=True)
