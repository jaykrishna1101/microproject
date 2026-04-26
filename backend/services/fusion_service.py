def fuse_sentiments(text_sentiment, text_conf, image_sentiment, image_conf):
    """
    Combines text and image sentiment predictions.
    If same: returns that sentiment and max confidence.
    If different: uses confidence weighted fusion (text 0.6, image 0.4).
    """
    
    text_sentiment = text_sentiment.upper()
    image_sentiment = image_sentiment.upper()
    
    if text_sentiment == image_sentiment:
        # Both agree
        final_conf = max(text_conf, image_conf)
        return text_sentiment, final_conf
        
    # Mapping sentiment to numerical for weighted calculation
    # POSITIVE = 1, NEUTRAL = 0, NEGATIVE = -1
    def sent_to_num(s):
        if s == "POSITIVE": return 1
        if s == "NEGATIVE": return -1
        return 0
        
    def num_to_sent(n):
        if n >= 0.2: return "POSITIVE"
        if n <= -0.2: return "NEGATIVE"
        return "NEUTRAL"
        
    text_score = sent_to_num(text_sentiment) * text_conf
    image_score = sent_to_num(image_sentiment) * image_conf
    
    # Weighted fusion
    final_raw_score = (text_score * 0.6) + (image_score * 0.4)
    
    final_sentiment = num_to_sent(final_raw_score)
    final_conf = abs(final_raw_score)
    
    return final_sentiment, float(final_conf)
