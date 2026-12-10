from flask import Blueprint, jsonify
from app.models import PortfolioItem
system_bp = Blueprint("system", __name__)

@system_bp.get("/health")
def health():
    return jsonify({"status":"ok"})
