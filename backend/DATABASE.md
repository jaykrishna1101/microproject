# SQLite Database Integration

## Overview
The backend now uses SQLite for persistent data storage of sentiment analysis results and aggregated metrics.

## Database Structure

### Tables

#### 1. `analysis_results`
Stores individual sentiment analysis results.

```sql
CREATE TABLE analysis_results (
    id INTEGER PRIMARY KEY,
    analysis_type VARCHAR(50) NOT NULL,           -- 'text', 'image', 'multimodal'
    model_used VARCHAR(100) NOT NULL,             -- 'hf', 'sklearn', 'vader', 'clip-vit'
    original_text TEXT,                           -- Input text
    original_image LONGTEXT,                      -- Base64 encoded image
    original_label VARCHAR(255),                  -- Image classification label
    text_sentiment VARCHAR(50),                   -- 'positive', 'negative', 'neutral'
    text_confidence FLOAT,                        -- 0.0 to 1.0
    image_sentiment VARCHAR(50),                  -- 'positive', 'negative', 'neutral'
    image_confidence FLOAT,                       -- 0.0 to 1.0
    final_sentiment VARCHAR(50) NOT NULL,        -- Final result sentiment
    confidence FLOAT NOT NULL,                    -- Final confidence score
    heatmap_url LONGTEXT,                         -- Base64 encoded Grad-CAM heatmap
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(100)                          -- For multi-user support
)
```

#### 2. `analytics_metrics`
Stores aggregated analytics across all analyses.

```sql
CREATE TABLE analytics_metrics (
    id INTEGER PRIMARY KEY,
    total_analyses INTEGER DEFAULT 0,
    positive_count INTEGER DEFAULT 0,
    negative_count INTEGER DEFAULT 0,
    neutral_count INTEGER DEFAULT 0,
    text_analyses INTEGER DEFAULT 0,
    image_analyses INTEGER DEFAULT 0,
    multimodal_analyses INTEGER DEFAULT 0,
    average_confidence FLOAT DEFAULT 0.0,
    last_updated DATETIME,
    user_id VARCHAR(100)
)
```

## Setup Instructions

### 1. Install Dependencies
```bash
pip install flask-sqlalchemy
```

Or if you're installing all dependencies:
```bash
pip install -r requirements.txt
```

### 2. Initialize Database
```bash
python backend/init_db.py
```

This will create:
- `backend/sentiment_analysis.db` (SQLite database file)
- Both tables with proper schema

### 3. Verify Database
```bash
# List database file
ls -la backend/sentiment_analysis.db

# Check database size
du -h backend/sentiment_analysis.db
```

## API Endpoints

### New Endpoints for History

#### Get All Analyses
```
GET /api/history?limit=100&offset=0&user_id=optional
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "analysis_type": "text",
      "model_used": "hf",
      "original_text": "...",
      "final_sentiment": "positive",
      "confidence": 0.95,
      "timestamp": "2024-01-15T10:30:00"
    }
  ],
  "count": 50
}
```

#### Get Specific Analysis
```
GET /api/analysis/<id>
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "analysis_type": "multimodal",
    "original_text": "...",
    "original_image": "base64...",
    "text_sentiment": "positive",
    "image_sentiment": "neutral",
    "final_sentiment": "positive",
    "confidence": 0.87,
    "heatmap_url": "base64...",
    "timestamp": "2024-01-15T10:30:00"
  }
}
```

#### Get Combined Metrics
```
GET /api/metrics?user_id=optional
```

Response:
```json
{
  "success": true,
  "data": {
    "totalAnalyses": 150,
    "averageConfidence": 0.8543,
    "sentimentDistribution": {
      "positive": 82,
      "negative": 35,
      "neutral": 33
    },
    "analysisTypeDistribution": {
      "text": 50,
      "image": 35,
      "multimodal": 65
    }
  }
}
```

#### Delete Single Analysis
```
DELETE /api/analysis/<id>
```

Response:
```json
{
  "success": true,
  "message": "Analysis deleted successfully"
}
```

#### Clear All History
```
DELETE /api/history?user_id=optional
```

Response:
```json
{
  "success": true,
  "message": "History cleared successfully"
}
```

#### Health Check
```
GET /api/health
```

Response:
```json
{
  "status": "healthy",
  "message": "Backend is running"
}
```

## Data Storage

### Location
- **Database File**: `backend/sentiment_analysis.db`
- **Size**: Grows with each analysis (typically 50KB-100KB per 1000 analyses)

### Automatic Saving
Analysis results are automatically saved to the database when:
- Text prediction completes (`/api/predict-text`)
- Image prediction completes (`/api/predict-image`)
- Multimodal prediction completes (`/api/predict-multimodal`)

### Error Handling
If database save fails, the API still returns the prediction result to the user. A warning is logged but the request doesn't fail.

## Database Queries (CLI)

### Access Database Directly
```bash
sqlite3 backend/sentiment_analysis.db
```

### Sample Queries
```sql
-- View all analyses
SELECT id, analysis_type, final_sentiment, confidence, created_at FROM analysis_results;

-- Count analyses by type
SELECT analysis_type, COUNT(*) as count FROM analysis_results GROUP BY analysis_type;

-- Get sentiment distribution
SELECT final_sentiment, COUNT(*) as count FROM analysis_results GROUP BY final_sentiment;

-- Get average confidence
SELECT AVG(confidence) as avg_confidence FROM analysis_results;

-- View metrics
SELECT * FROM analytics_metrics;
```

## Performance Notes

- **Query Speed**: <100ms for most queries with < 10,000 analyses
- **Storage**: ~1MB per 5,000 analyses (with images)
- **Concurrent Writes**: SQLite handles up to ~1000 writes/second
- **Recommended Backup**: Backup `sentiment_analysis.db` daily for important data

## Migration to Production

For larger deployments, consider migrating to:
1. **PostgreSQL** - Better concurrent write support
2. **MongoDB** - Schema-less, document-based
3. **Cloud Solutions** - Firebase, AWS RDS, etc.

## Troubleshooting

### Database Locked Error
```
sqlite3.OperationalError: database is locked
```

**Solution**: Restart the Flask app or close other connections to the database.

### Disk Space Issues
If the database grows too large:
```bash
# Vacuum database to reclaim space
sqlite3 backend/sentiment_analysis.db "VACUUM;"
```

### Permission Errors
Ensure the backend directory is writable:
```bash
chmod 755 backend/
```

## Backing Up Data

```bash
# Create backup
cp backend/sentiment_analysis.db backend/sentiment_analysis_backup_$(date +%Y%m%d).db

# Automated backup (add to cron)
cp backend/sentiment_analysis.db /backup/sentiment_db_$(date +%Y%m%d_%H%M%S).db
```
