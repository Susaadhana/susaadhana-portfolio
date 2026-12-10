import os
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_wtf.csrf import CSRFProtect, generate_csrf
from dotenv import load_dotenv

load_dotenv()
db = SQLAlchemy()
csrf = CSRFProtect()
limiter = Limiter(key_func=get_remote_address, default_limits=[])

def create_app():
    app = Flask(__name__)
    app.config.from_object("config.Config")
    app.config["PERMANENT_SESSION_LIFETIME"] = 60 * 60 * 4
    db.init_app(app)
    csrf.init_app(app)
    limiter.init_app(app)
    CORS(app, supports_credentials=True, origins=[app.config["FRONTEND_ORIGIN"]])

    from app.routes.auth import auth_bp
    from app.routes.content import content_bp
    from app.routes.admin import admin_bp
    from app.routes.system import system_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(content_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(system_bp, url_prefix="/api")

    @app.get("/api/csrf")
    def csrf_token():
        return jsonify({"csrfToken": generate_csrf()})

    @app.errorhandler(413)
    def too_large(_):
        return jsonify({"error": "File is too large. Maximum size is 5 MB."}), 413

    with app.app_context():
        from app.models import Admin, PortfolioItem, SecurityEvent
        db.create_all()
        seed_content()

    return app

def seed_content():
    from app.models import PortfolioItem
    if PortfolioItem.query.first():
        return
    starter = [
        ("profile", "hero", {"name":"Susaadhana Adigopula","headline":"Building ideas into reality.","role":"Aspiring Software Engineer","tagline":"Somewhere between imagination and innovation.","location":"India","bio":"I am a Computer Science student who enjoys learning, designing and building useful software. I am exploring software engineering, cybersecurity and AI."}),
        ("skills", "Programming", {"items":["C++","Java","Python","HTML","MySQL"]}),
        ("skills", "Tools", {"items":["Git","GitHub","VS Code"]}),
        ("projects", "ACHIEVO", {"description":"University Awards & Achievements Portal built to manage student achievement submissions and verification.","stack":["Java","Swing","JDBC","MySQL"],"status":"Academic project","github":""}),
        ("projects", "JOURNEO", {"description":"Smart Travel Planning and Itinerary Management System.","stack":["React","Vite","Node.js","Express"],"status":"In progress","github":""}),
        ("projects", "Digital Pet Care System", {"description":"A C++ application for managing pet records with add, view, search, delete, load and save features.","stack":["C++","OOP","File Handling"],"status":"Academic team project","github":""}),
        ("experience", "Student Activities", {"role":"NSS Member and Student Affairs Discipline Committee","description":"Participated in student activities, awareness initiatives and campus responsibilities.","period":"Add dates"}),
        ("timeline", "The learning journey", {"description":"Learning programming fundamentals, building academic projects and exploring software engineering.","date":"2026"}),
        ("settings", "contact", {"email":"","linkedin":"","github":"","resume_url":""})
    ]
    for section, title, data in starter:
        db.session.add(PortfolioItem(section=section, title=title, data=data, is_published=True))
    db.session.commit()
