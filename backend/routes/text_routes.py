from flask import Blueprint, request, jsonify
from backend.services.text_service import text_predict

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
    
    return jsonify({
        "text_sentiment": sentiment,
        "confidence": score
    })
