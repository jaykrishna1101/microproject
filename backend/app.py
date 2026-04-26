import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from flask import Flask
from flask_cors import CORS
from backend.routes.text_routes import text_bp
from backend.routes.image_routes import image_bp
from backend.routes.multimodal_routes import multimodal_bp
from backend.services.text_service import init_text_models
from backend.services.image_service import init_image_models

def create_app():
    app = Flask(__name__)
    # Enable CORS for the frontend port 3000
    CORS(app, resources={r"/*": {"origins": "*"}})
    
    # Register blueprints
    app.register_blueprint(text_bp, url_prefix='/api')
    app.register_blueprint(image_bp, url_prefix='/api')
    app.register_blueprint(multimodal_bp, url_prefix='/api')
    
    # Initialize models
    init_text_models()
    init_image_models()
    
    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
