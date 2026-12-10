"""Input validation for admin-managed content. Returns (cleaned_dict, errors_dict)."""
import re
from urllib.parse import urlparse

GITHUB_RE = re.compile(r"^https://github\.com/[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)?/?$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _str(data, key, max_len, required=False):
    value = data.get(key, "")
    if value is None:
        value = ""
    if not isinstance(value, str):
        return None, f"{key} must be text"
    value = value.strip()
    if required and not value:
        return None, f"{key} is required"
    if len(value) > max_len:
        return None, f"{key} must be at most {max_len} characters"
    return value, None


def _str_list(data, key, max_items=20, max_len=60):
    value = data.get(key, [])
    if value is None:
        value = []
    if not isinstance(value, list) or len(value) > max_items:
        return None, f"{key} must be a list of at most {max_items} items"
    cleaned = []
    for item in value:
        if not isinstance(item, str) or len(item.strip()) > max_len:
            return None, f"Each item in {key} must be text of at most {max_len} characters"
        if item.strip():
            cleaned.append(item.strip())
    return cleaned, None


def _optional_url(data, key, must_be_github=False):
    value, err = _str(data, key, 255)
    if err:
        return None, err
    if not value:
        return "", None
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc:
        return None, f"{key} must be an https:// link"
    if must_be_github and not GITHUB_RE.match(value):
        return None, f"{key} must be a GitHub repository link (https://github.com/...)"
    return value, None


def validate_skill(data):
    out, errors = {}, {}
    for key, max_len, required in (("category", 80, True), ("name", 80, True), ("note", 160, False)):
        value, err = _str(data, key, max_len, required)
        if err:
            errors[key] = err
        else:
            out[key] = value
    order = data.get("sort_order", 0)
    try:
        out["sort_order"] = int(order)
    except (TypeError, ValueError):
        errors["sort_order"] = "sort_order must be a whole number"
    out["is_visible"] = 1 if data.get("is_visible", True) else 0
    return out, errors


def validate_project(data):
    out, errors = {}, {}
    for key, max_len, required in (("title", 120, True), ("description", 2000, True), ("status", 60, False)):
        value, err = _str(data, key, max_len, required)
        if err:
            errors[key] = err
        else:
            out[key] = value
    techs, err = _str_list(data, "technologies")
    if err:
        errors["technologies"] = err
    else:
        out["technologies"] = techs
    out["github_url"], err = _optional_url(data, "github_url", must_be_github=True)
    if err:
        errors["github_url"] = err
    out["live_url"], err = _optional_url(data, "live_url")
    if err:
        errors["live_url"] = err
    out["image_url"], err = _optional_url(data, "image_url")
    if err:
        errors["image_url"] = err
    try:
        out["sort_order"] = int(data.get("sort_order", 0))
    except (TypeError, ValueError):
        errors["sort_order"] = "sort_order must be a whole number"
    out["is_visible"] = 1 if data.get("is_visible", True) else 0
    return out, errors


PROFILE_TEXT_FIELDS = {
    "full_name": 120, "headline": 160, "tagline": 160, "intro": 400, "about_text": 3000,
    "college": 200, "location": 160, "degree": 160, "branch": 160, "year_of_study": 40,
    "semester": 40, "current_cgpa": 10, "expected_graduation": 10, "tenth_score": 10,
    "twelfth_score": 10, "career_goal": 1000, "email": 190,
}


def validate_profile(data):
    out, errors = {}, {}
    for key, max_len in PROFILE_TEXT_FIELDS.items():
        if key not in data:
            continue
        value, err = _str(data, key, max_len, required=key == "full_name")
        if err:
            errors[key] = err
        else:
            out[key] = value
    if out.get("email") and not EMAIL_RE.match(out["email"]):
        errors["email"] = "email is not a valid address"
    for key, must_gh in (("github_url", True), ("linkedin_url", False)):
        if key in data:
            out[key], err = _optional_url(data, key, must_be_github=must_gh)
            if err:
                errors[key] = err
    for key in ("interests", "activities"):
        if key in data:
            out[key], err = _str_list(data, key)
            if err:
                errors[key] = err
    return out, errors
