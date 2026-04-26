from flask import Blueprint, request, jsonify
from backend.services.image_service import image_predict, generate_gradcam

image_bp = Blueprint('image_bp', __name__)

@image_bp.route('/predict-image', methods=['POST'])
def predict_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image provided"}), 400
        
    image_file = request.files['image']
    image_bytes = image_file.read()
    
    sentiment, score, original_label = image_predict(image_bytes)
    
    return jsonify({
        "image_sentiment": sentiment,
        "confidence": score,
        "original_label": original_label
    })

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
