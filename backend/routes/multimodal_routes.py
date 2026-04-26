from flask import Blueprint, request, jsonify
import base64
from backend.services.text_service import text_predict
from backend.services.image_service import image_predict, generate_gradcam
from backend.services.fusion_service import fuse_sentiments
from backend.services.db_service import save_analysis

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

    # Generate Grad-CAM
    heatmap_b64 = generate_gradcam(image_bytes)

    # Fuse
    final_sentiment, final_conf = fuse_sentiments(
        text_sentiment, text_conf,
        image_sentiment, image_conf
    )

    result = {
        "text_sentiment": text_sentiment.lower(),
        "image_sentiment": image_sentiment.lower(),
        "final_sentiment": final_sentiment.lower(),
        "confidence": round(final_conf, 4),
        "heatmap_url": f"data:image/jpeg;base64,{heatmap_b64}" if heatmap_b64 else None
    }

    # Convert image to base64 for storage
    image_b64 = base64.b64encode(image_bytes).decode('utf-8')

    # Save to database
    try:
        save_analysis(
            analysis_type='multimodal',
            model_used=selected_model,
            original_text=text,
            original_image=image_b64,
            text_sentiment=text_sentiment.lower(),
            text_confidence=text_conf,
            image_sentiment=image_sentiment.lower(),
            image_confidence=image_conf,
            final_sentiment=final_sentiment.lower(),
            confidence=final_conf,
            heatmap_url=heatmap_b64,
            user_id=request.form.get('user_id')
        )
    except Exception as e:
        print(f"Warning: Failed to save analysis to database: {e}")

    return jsonify(result)

