from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class AnalysisResult(db.Model):
    """Store sentiment analysis results"""
    __tablename__ = 'analysis_results'

    id = db.Column(db.Integer, primary_key=True)

    # Analysis metadata
    analysis_type = db.Column(db.String(50), nullable=False)  # 'text', 'image', 'multimodal'
    model_used = db.Column(db.String(100), nullable=False)  # 'hf', 'sklearn', 'vader', etc.

    # Input data
    original_text = db.Column(db.Text, nullable=True)
    original_image = db.Column(db.LongText, nullable=True)  # base64 encoded image
    original_label = db.Column(db.String(255), nullable=True)

    # Text sentiment results
    text_sentiment = db.Column(db.String(50), nullable=True)  # 'positive', 'negative', 'neutral'
    text_confidence = db.Column(db.Float, nullable=True)

    # Image sentiment results
    image_sentiment = db.Column(db.String(50), nullable=True)
    image_confidence = db.Column(db.Float, nullable=True)

    # Final/combined results
    final_sentiment = db.Column(db.String(50), nullable=False)
    confidence = db.Column(db.Float, nullable=False)

    # Heatmap for image analysis
    heatmap_url = db.Column(db.LongText, nullable=True)  # base64 encoded heatmap

    # Metadata
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    user_id = db.Column(db.String(100), nullable=True)  # For future multi-user support

    def to_dict(self):
        """Convert to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'analysis_type': self.analysis_type,
            'model_used': self.model_used,
            'original_text': self.original_text,
            'original_image': self.original_image,
            'original_label': self.original_label,
            'text_sentiment': self.text_sentiment,
            'text_confidence': self.text_confidence,
            'image_sentiment': self.image_sentiment,
            'image_confidence': self.image_confidence,
            'final_sentiment': self.final_sentiment,
            'confidence': self.confidence,
            'heatmap_url': self.heatmap_url,
            'timestamp': self.created_at.isoformat(),
            'created_at': self.created_at.isoformat(),
        }

    def __repr__(self):
        return f'<AnalysisResult {self.id}: {self.analysis_type} - {self.final_sentiment}>'


class AnalyticsMetrics(db.Model):
    """Store aggregated analytics metrics"""
    __tablename__ = 'analytics_metrics'

    id = db.Column(db.Integer, primary_key=True)

    total_analyses = db.Column(db.Integer, default=0)

    # Sentiment distribution
    positive_count = db.Column(db.Integer, default=0)
    negative_count = db.Column(db.Integer, default=0)
    neutral_count = db.Column(db.Integer, default=0)

    # Analysis type distribution
    text_analyses = db.Column(db.Integer, default=0)
    image_analyses = db.Column(db.Integer, default=0)
    multimodal_analyses = db.Column(db.Integer, default=0)

    # Average confidence
    average_confidence = db.Column(db.Float, default=0.0)

    # Metadata
    last_updated = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user_id = db.Column(db.String(100), nullable=True)  # For future multi-user support

    def to_dict(self):
        """Convert to dictionary for JSON serialization"""
        return {
            'totalAnalyses': self.total_analyses,
            'averageConfidence': round(self.average_confidence, 4),
            'sentimentDistribution': {
                'positive': self.positive_count,
                'negative': self.negative_count,
                'neutral': self.neutral_count,
            },
            'analysisTypeDistribution': {
                'text': self.text_analyses,
                'image': self.image_analyses,
                'multimodal': self.multimodal_analyses,
            },
        }

    def __repr__(self):
        return f'<AnalyticsMetrics: {self.total_analyses} analyses>'
