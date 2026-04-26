import os

# Database Configuration
SQLALCHEMY_DATABASE_URI = 'sqlite:///sentiment_analysis.db'
SQLALCHEMY_TRACK_MODIFICATIONS = False

# Database file location
DB_PATH = os.path.join(os.path.dirname(__file__), 'sentiment_analysis.db')
