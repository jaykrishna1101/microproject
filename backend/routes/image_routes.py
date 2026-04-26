from flask import Blueprint, request, jsonify
import base64
from backend.services.image_service import image_predict, generate_gradcam
from backend.services.db_service import save_analysis

image_bp = Blueprint('image_bp', __name__)

@image_bp.route('/predict-image', methods=['POST'])
def predict_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400

    image_file = request.files['image']
    image_bytes = image_file.read()

    sentiment, score, original_label = image_predict(image_bytes)

    # Convert image to base64 for storage
    image_b64 = base64.b64encode(image_bytes).decode('utf-8')

    result = {
        "image_sentiment": sentiment,
        "confidence": score,
        "original_label": original_label
    }

    # Save to database
    try:
        save_analysis(
            analysis_type='image',
            model_used='clip-vit',
            original_image=image_b64,
            original_label=original_label,
            image_sentiment=sentiment.lower(),
            image_confidence=score,
            final_sentiment=sentiment.lower(),
            confidence=score,
            user_id=request.form.get('user_id')
        )
    except Exception as e:
        print(f"Warning: Failed to save analysis to database: {e}")

    return jsonify(result)

@image_bp.route('/gradcam', methods=['POST'])
def gradcam():
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400

    image_file = request.files['image']
    image_bytes = image_file.read()

    heatmap_b64 = generate_gradcam(image_bytes)

    if heatmap_b64 is None:
        return jsonify({"error": "Failed to generate Grad-CAM"}), 500

    return jsonify({
        "heatmap_image_url": f"data:image/jpeg;base64,{heatmap_b64}"
    })

