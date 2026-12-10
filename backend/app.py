"""Flask application factory for the SUSAADHANA portfolio API."""
import logging

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

from config import Config
from db import close_db
from extensions import csrf, limiter
from routes_admin import admin_bp
from routes_public import public_bp


def create_app(config_overrides=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    if config_overrides:
        app.config.update(config_overrides)
    logging.basicConfig(level=logging.INFO)

    csrf.init_app(app)
    limiter.init_app(app)
    app.teardown_appcontext(close_db)

    app.register_blueprint(public_bp)
    app.register_blueprint(admin_bp)

    @app.errorhandler(400)
    def bad_request(e):
        # Flask-WTF raises CSRFError (a 400 subclass) for missing or invalid tokens.
        if "CSRF" in (e.description or ""):
            return jsonify(error="Invalid or missing CSRF token. Refresh the page and try again."), 400
        return jsonify(error="Bad request"), 400

    @app.errorhandler(HTTPException)
    def http_error(e):
        if e.code == 429:
            return jsonify(error="Too many attempts. Please wait and try again."), 429
        return jsonify(error=e.name), e.code

    @app.errorhandler(Exception)
    def unexpected(e):
        app.logger.exception("Unhandled error: %s", e)
        return jsonify(error="Internal server error"), 500

    return app


if __name__ == "__main__":
    create_app().run(host="127.0.0.1", port=5000, debug=False)
