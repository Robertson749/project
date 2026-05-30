from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_marshmallow import Marshmallow
from flask_sqlalchemy import SQLAlchemy

from app.config import Config

db = SQLAlchemy()
ma = Marshmallow()
jwt = JWTManager()


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    ma.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    from app.routes.auth import auth_bp
    from app.routes.citizens import citizens_bp
    from app.routes.land_cases import land_cases_bp
    from app.routes.land_officers import land_officers_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(citizens_bp, url_prefix="/api/citizens")
    app.register_blueprint(land_cases_bp, url_prefix="/api/land-cases")
    app.register_blueprint(land_officers_bp, url_prefix="/api/land-officers")

    @app.route("/api/health")
    def health():
        return {"status": "ok"}, 200

    with app.app_context():
        db.create_all()

    return app
