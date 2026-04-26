import os
import joblib
from transformers import pipeline
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from backend.utils.helpers import clean_text

# --- Global Model Variables ---
_vader_analyzer = None
_hf_text_pipeline = None
_sklearn_pipeline = None

def init_text_models():
    """Initializes models upon app startup to avoid reloading on each request."""
    global _vader_analyzer, _hf_text_pipeline, _sklearn_pipeline
    
    if _vader_analyzer is None:
        print("Loading VADER...")
        _vader_analyzer = SentimentIntensityAnalyzer()
        
    if _hf_text_pipeline is None:
        print("Loading HuggingFace Default Text...")
        _hf_text_pipeline = pipeline(
            "sentiment-analysis", 
            model="distilbert-base-uncased-finetuned-sst-2-english"
        )
        
    if _sklearn_pipeline is None:
        print("Loading Sklearn Text...")
        model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'sentiment_model_pipeline.joblib')
        if os.path.exists(model_path):
            _sklearn_pipeline = joblib.load(model_path)
        else:
            print(f"WARNING: Sklearn model not found at {model_path}.")

def text_predict(text, model_type='hf'):
    """
    Predict sentiment based on the chosen model.
    Returns: label (POSITIVE/NEGATIVE/NEUTRAL), score (0.0 to 1.0)
    """
    if not text or not text.strip():
        return "NEUTRAL", 0.0
        
    # Lazy initialization if somehow missed
    if _vader_analyzer is None:
        init_text_models()

    if model_type == 'hf':
        try:
            res = _hf_text_pipeline(text)[0]
            # res['label'] is generally 'POSITIVE' or 'NEGATIVE' for distilbert-sst-2
            return res['label'].upper(), float(res['score'])
        except Exception as e:
            print(f"HF Error: {e}")
            return "NEUTRAL", 0.0
            
    elif model_type == 'sklearn':
        if _sklearn_pipeline is None:
            return "NEUTRAL", 0.0
        cleaned = clean_text(text)
        prediction = _sklearn_pipeline.predict([cleaned])[0] # 'positive' or 'negative'
        proba = _sklearn_pipeline.predict_proba([cleaned])[0]
        score = max(proba)
        return prediction.upper(), float(score)
        
    elif model_type == 'vader':
        res = _vader_analyzer.polarity_scores(text)
        compound = res['compound']
        if compound >= 0.05:
            label = "POSITIVE"
        elif compound <= -0.05:
            label = "NEGATIVE"
        else:
            label = "NEUTRAL"
        # Map compound to an absolute score or proxy roughly
        # VADER score ranges -1 to 1, we want 0 to 1 for confidence.
        # We can just take absolute for confidence.
        conf = abs(compound) if abs(compound) > 0 else 0.5
        return label, float(conf)
        
    return "NEUTRAL", 0.0
