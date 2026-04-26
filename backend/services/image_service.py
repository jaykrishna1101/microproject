import io
import base64
import torch
import torch.nn.functional as F
import numpy as np
from PIL import Image
import cv2
from transformers import pipeline, AutoImageProcessor, AutoModelForImageClassification

# --- Global Model ---
# --- Global Models ---
_image_processor = None
_image_model = None
_hf_image_pipeline = None  # Original ResNet50
_clip_pipeline = None      # Zero-shot CLIP for sentiment

def init_image_models():
    """Initializes ResNet50 for Grad-CAM and CLIP for Sentiment."""
    global _hf_image_pipeline, _image_processor, _image_model, _clip_pipeline
    
    if _clip_pipeline is None:
        print("Loading Zero-Shot Sentiment Model (CLIP)...")
        _clip_pipeline = pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")

    if _image_model is None:
        print("Loading Grad-CAM Model (microsoft/resnet-50)...")
        model_name = "microsoft/resnet-50"
        _image_processor = AutoImageProcessor.from_pretrained(model_name)
        _image_model = AutoModelForImageClassification.from_pretrained(model_name)
        # Keep old pipeline for backwards compatibility if needed, but not primary
        _hf_image_pipeline = pipeline("image-classification", model=model_name)

def map_clip_to_sentiment(label):
    label = label.lower()
    if "positive" in label:
        return "POSITIVE"
    if "negative" in label:
        return "NEGATIVE"
    return "NEUTRAL"

def image_predict(image_bytes):
    """
    Given image bytes, returns a mapped sentiment and confidence score using CLIP zero-shot.
    """
    if _clip_pipeline is None:
        init_image_models()
        
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Use CLIP for Zero-Shot classification to these specific sentiments
        candidate_labels = ["positive sentiment", "negative sentiment", "neutral sentiment"]
        res = _clip_pipeline(image, candidate_labels=candidate_labels)
        
        # best result
        best_pred = res[0]
        label = best_pred['label']
        conf = best_pred['score']
        
        sentiment = map_clip_to_sentiment(label)
        return sentiment, float(conf), label
    except Exception as e:
        print(f"Image Error: {e}")
        return "NEUTRAL", 0.0, "error"

class GradCAM:
    def __init__(self, model, target_layer):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None
        
        target_layer.register_forward_hook(self.save_activation)
        target_layer.register_full_backward_hook(self.save_gradient)
        
    def save_activation(self, module, input, output):
        self.activations = output
        
    def save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0]
        
    def __call__(self, x_tensor):
        self.model.eval()
        output = self.model(x_tensor)
        
        logits = output.logits
        pred_class = logits.argmax(dim=1).item()
        
        self.model.zero_grad()
        score = logits[0, pred_class]
        score.backward()
        
        pooled_gradients = torch.mean(self.gradients, dim=[0, 2, 3])
        for i in range(self.activations.shape[1]):
            self.activations[:, i, :, :] *= pooled_gradients[i]
            
        heatmap = torch.mean(self.activations, dim=1).squeeze()
        heatmap = F.relu(heatmap)
        heatmap /= torch.max(heatmap)
        
        return heatmap.detach().cpu().numpy()

def generate_gradcam(image_bytes):
    if _image_model is None:
        init_image_models()
        
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        inputs = _image_processor(images=image, return_tensors="pt")
        
        # Resnet target layer is usually the last basic block of the last layer
        target_layer = _image_model.resnet.encoder.stages[-1].layers[-1]
        
        grad_cam = GradCAM(_image_model, target_layer)
        
        heatmap = grad_cam(inputs.pixel_values)
        
        # Resize heatmap to match image size
        image_np = np.array(image)
        heatmap_resized = cv2.resize(heatmap, (image_np.shape[1], image_np.shape[0]))
        
        # Colorize
        heatmap_cv = np.uint8(255 * heatmap_resized)
        colormap = cv2.applyColorMap(heatmap_cv, cv2.COLORMAP_JET)
        
        # Overlay
        overlay = cv2.addWeighted(cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR), 0.5, colormap, 0.5, 0)
        
        # Encode back to base64
        _, buffer = cv2.imencode('.jpg', overlay)
        overlay_b64 = base64.b64encode(buffer).decode('utf-8')
        
        return overlay_b64
        
    except Exception as e:
        print(f"GradCAM Error: {e}")
        return None
