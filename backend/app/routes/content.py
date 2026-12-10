from flask import Blueprint, jsonify
from app.models import PortfolioItem

content_bp = Blueprint("content", __name__)

@content_bp.get("/content")
def public_content():
    items = PortfolioItem.query.filter_by(is_published=True).order_by(PortfolioItem.sort_order, PortfolioItem.id).all()
    return jsonify([{"id":x.id,"section":x.section,"title":x.title,"data":x.data,"updated_at":x.updated_at.isoformat() if x.updated_at else None} for x in items])
