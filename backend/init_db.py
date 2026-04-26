import os
from backend.app import create_app
from backend.models.db_models import db

def init_db():
    """Initialize database and create tables"""
    app = create_app()

    with app.app_context():
        # Create all tables
        db.create_all()
        print("✓ Database initialized successfully!")
        print(f"✓ Database location: {os.path.abspath('backend/sentiment_analysis.db')}")

if __name__ == '__main__':
    init_db()
