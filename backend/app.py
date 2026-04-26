import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from flask import Flask
from flask_cors import CORS
from backend.config import SQLALCHEMY_DATABASE_URI, SQLALCHEMY_TRACK_MODIFICATIONS
from backend.models.db_models import db
from backend.routes.text_routes import text_bp
from backend.routes.image_routes import image_bp
from backend.routes.multimodal_routes import multimodal_bp
from backend.routes.history_routes import history_bp
from backend.services.text_service import init_text_models
from backend.services.image_service import init_image_models

def create_app():
    app = Flask(__name__)

    # Database configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS

    # Initialize database
    db.init_app(app)

    # Enable CORS for the frontend port 3000
    CORS(app, resources={r"/*": {"origins": "*"}})

    # Register blueprints
    app.register_blueprint(text_bp, url_prefix='/api')
    app.register_blueprint(image_bp, url_prefix='/api')
    app.register_blueprint(multimodal_bp, url_prefix='/api')
    app.register_blueprint(history_bp, url_prefix='/api')

    # Initialize models
    init_text_models()
    init_image_models()

    # Create tables if they don't exist
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
