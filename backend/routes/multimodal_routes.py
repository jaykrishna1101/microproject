from flask import Blueprint, request, jsonify
from backend.services.text_service import text_predict
from backend.services.image_service import image_predict
from backend.services.fusion_service import fuse_sentiments

multimodal_bp = Blueprint('multimodal_bp', __name__)

@multimodal_bp.route('/predict-multimodal', methods=['POST'])
def predict_multimodal():
    # Expects form-data: image file, text string, model selection
    text = request.form.get('text', '')
    selected_model = request.form.get('model', 'hf')
    
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400
        
    image_file = request.files['image']
    image_bytes = image_file.read()
    
    # Predict text
    text_sentiment, text_conf = text_predict(text, selected_model)
    
    # Predict image
    image_sentiment, image_conf, _ = image_predict(image_bytes)
    
    # Fuse
    final_sentiment, final_conf = fuse_sentiments(
        text_sentiment, text_conf,
        image_sentiment, image_conf
    )
    
    return jsonify({
        "text_sentiment": text_sentiment.lower(),
        "image_sentiment": image_sentiment.lower(),
        "final_sentiment": final_sentiment.lower(),
        "confidence": round(final_conf, 4)
    })
