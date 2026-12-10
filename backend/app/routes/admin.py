from flask import Blueprint, request, jsonify, session
from app import db
from app.models import PortfolioItem, SecurityEvent
from app.security.guards import admin_required

admin_bp = Blueprint("admin", __name__)

@admin_bp.get("/items")
@admin_required
def list_items():
    items = PortfolioItem.query.order_by(PortfolioItem.section, PortfolioItem.sort_order, PortfolioItem.id).all()
    return jsonify([serialize(x) for x in items])

@admin_bp.post("/items")
@admin_required
def create_item():
    payload = request.get_json(silent=True) or {}
    section = str(payload.get("section", "")).strip()
    title = str(payload.get("title", "")).strip()
    if section not in {"profile","skills","projects","achievements","experience","timeline","settings"} or not title:
        return jsonify({"error":"Choose a valid section and enter a title"}), 400
    item = PortfolioItem(section=section, title=title[:180], data=payload.get("data") or {},
        is_published=bool(payload.get("is_published", True)), sort_order=int(payload.get("sort_order", 0)))
    db.session.add(item)
    db.session.commit()
    return jsonify(serialize(item)), 201

@admin_bp.put("/items/<int:item_id>")
@admin_required
def update_item(item_id):
    item = db.get_or_404(PortfolioItem, item_id)
    payload = request.get_json(silent=True) or {}
    if "title" in payload:
        item.title = str(payload["title"]).strip()[:180]
    if "section" in payload and payload["section"] in {"profile","skills","projects","achievements","experience","timeline","settings"}:
        item.section = payload["section"]
    if "data" in payload and isinstance(payload["data"], dict):
        item.data = payload["data"]
    if "is_published" in payload:
        item.is_published = bool(payload["is_published"])
    if "sort_order" in payload:
        item.sort_order = int(payload["sort_order"])
    db.session.commit()
    return jsonify(serialize(item))

@admin_bp.delete("/items/<int:item_id>")
@admin_required
def delete_item(item_id):
    item = db.get_or_404(PortfolioItem, item_id)
    db.session.delete(item)
    db.session.commit()
    return jsonify({"message":"Deleted"})

@admin_bp.get("/events")
@admin_required
def events():
    rows = SecurityEvent.query.order_by(SecurityEvent.created_at.desc()).limit(100).all()
    return jsonify([{"id":x.id,"event_type":x.event_type,"username":x.username,"ip_address":x.ip_address,
        "created_at":x.created_at.isoformat()} for x in rows])

@admin_bp.get("/stats")
@admin_required
def stats():
    return jsonify({
        "projects": PortfolioItem.query.filter_by(section="projects", is_published=True).count(),
        "skills": PortfolioItem.query.filter_by(section="skills", is_published=True).count(),
        "achievements": PortfolioItem.query.filter_by(section="achievements", is_published=True).count(),
        "experience": PortfolioItem.query.filter_by(section="experience", is_published=True).count(),
        "total_items": PortfolioItem.query.count()
    })

def serialize(x):
    return {"id":x.id,"section":x.section,"title":x.title,"data":x.data,"is_published":x.is_published,
            "sort_order":x.sort_order,"updated_at":x.updated_at.isoformat() if x.updated_at else None}
