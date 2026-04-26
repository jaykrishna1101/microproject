from backend.models.db_models import db, AnalysisResult, AnalyticsMetrics
from datetime import datetime

def save_analysis(analysis_type, model_used, original_text=None, original_image=None,
                  original_label=None, text_sentiment=None, text_confidence=None,
                  image_sentiment=None, image_confidence=None, final_sentiment=None,
                  confidence=None, heatmap_url=None, user_id=None):
    """Save analysis result to database"""
    try:
        result = AnalysisResult(
            analysis_type=analysis_type,
            model_used=model_used,
            original_text=original_text,
            original_image=original_image,
            original_label=original_label,
            text_sentiment=text_sentiment,
            text_confidence=text_confidence,
            image_sentiment=image_sentiment,
            image_confidence=image_confidence,
            final_sentiment=final_sentiment,
            confidence=confidence,
            heatmap_url=heatmap_url,
            user_id=user_id,
        )

        db.session.add(result)
        db.session.commit()

        # Update metrics
        update_metrics(final_sentiment, analysis_type, confidence, user_id)

        print(f"Saved analysis result {result.id} to database")
        return result.to_dict()

    except Exception as e:
        db.session.rollback()
        print(f"Error saving analysis: {e}")
        raise


def update_metrics(final_sentiment, analysis_type, confidence, user_id=None):
    """Update aggregated metrics"""
    try:
        metrics = AnalyticsMetrics.query.filter_by(user_id=user_id).first()

        if not metrics:
            metrics = AnalyticsMetrics(user_id=user_id)
            db.session.add(metrics)

        # Update counts
        metrics.total_analyses += 1

        # Update sentiment distribution
        if final_sentiment:
            sentiment_lower = final_sentiment.lower()
            if sentiment_lower == 'positive':
                metrics.positive_count += 1
            elif sentiment_lower == 'negative':
                metrics.negative_count += 1
            else:
                metrics.neutral_count += 1

        # Update analysis type distribution
        if analysis_type == 'text':
            metrics.text_analyses += 1
        elif analysis_type == 'image':
            metrics.image_analyses += 1
        elif analysis_type == 'multimodal':
            metrics.multimodal_analyses += 1

        # Update average confidence
        total = metrics.total_analyses
        current_avg = metrics.average_confidence
        metrics.average_confidence = (current_avg * (total - 1) + confidence) / total

        metrics.last_updated = datetime.utcnow()

        db.session.commit()
        print(f"Updated metrics for user {user_id}")

    except Exception as e:
        db.session.rollback()
        print(f"Error updating metrics: {e}")
        raise


def get_all_analyses(user_id=None, limit=100, offset=0):
    """Get all analysis results"""
    try:
        query = AnalysisResult.query
        if user_id:
            query = query.filter_by(user_id=user_id)

        results = query.order_by(AnalysisResult.created_at.desc()).limit(limit).offset(offset).all()
        return [result.to_dict() for result in results]

    except Exception as e:
        print(f"Error retrieving analyses: {e}")
        return []


def get_analysis_by_id(analysis_id):
    """Get specific analysis by ID"""
    try:
        result = AnalysisResult.query.get(analysis_id)
        return result.to_dict() if result else None

    except Exception as e:
        print(f"Error retrieving analysis: {e}")
        return None


def get_metrics(user_id=None):
    """Get aggregated metrics"""
    try:
        metrics = AnalyticsMetrics.query.filter_by(user_id=user_id).first()

        if not metrics:
            return {
                'totalAnalyses': 0,
                'averageConfidence': 0.0,
                'sentimentDistribution': {'positive': 0, 'negative': 0, 'neutral': 0},
                'analysisTypeDistribution': {'text': 0, 'image': 0, 'multimodal': 0},
            }

        return metrics.to_dict()

    except Exception as e:
        print(f"Error retrieving metrics: {e}")
        return {}


def delete_analysis(analysis_id):
    """Delete analysis by ID"""
    try:
        result = AnalysisResult.query.get(analysis_id)
        if result:
            db.session.delete(result)
            db.session.commit()
            return True
        return False

    except Exception as e:
        db.session.rollback()
        print(f"Error deleting analysis: {e}")
        return False


def clear_history(user_id=None):
    """Clear all analyses (optional, use with caution)"""
    try:
        query = AnalysisResult.query
        if user_id:
            query = query.filter_by(user_id=user_id)

        query.delete()
        db.session.commit()

        # Reset metrics
        metrics_query = AnalyticsMetrics.query
        if user_id:
            metrics_query = metrics_query.filter_by(user_id=user_id)

        metrics_query.delete()
        db.session.commit()

        print(f"Cleared history for user {user_id}")
        return True

    except Exception as e:
        db.session.rollback()
        print(f"Error clearing history: {e}")
        return False
