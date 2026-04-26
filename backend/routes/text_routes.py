from flask import Blueprint, request, jsonify
from backend.services.text_service import text_predict
from backend.services.db_service import save_analysis

text_bp = Blueprint('text_bp', __name__)

@text_bp.route('/predict-text', methods=['POST'])
def predict_text():
    # Example request: multipart/form-data or application/json
    selected_model = request.form.get('model', 'hf')
    text = request.form.get('text', '')

    if not text:
        # Check json fallback
        if request.is_json:
            data = request.get_json()
            selected_model = data.get('model', 'hf')
            text = data.get('text', '')

    if not text:
        return jsonify({"error": "No text provided"}), 400

    sentiment, score = text_predict(text, selected_model)

    result = {
        "text_sentiment": sentiment,
        "confidence": score
    }

    # Save to database
    try:
        save_analysis(
            analysis_type='text',
            model_used=selected_model,
            original_text=text,
            text_sentiment=sentiment.lower(),
            text_confidence=score,
            final_sentiment=sentiment.lower(),
            confidence=score,
            user_id=request.form.get('user_id') or request.json.get('user_id') if request.is_json else None
        )
    except Exception as e:
        print(f"Warning: Failed to save analysis to database: {e}")
        # Don't fail the request if database save fails

    return jsonify(result)

