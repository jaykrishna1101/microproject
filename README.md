# Multimodal Sentiment Analysis System 🚀

A professional, industrial-grade full-stack system that combines text and visual signals to predict sentiment using neural fusion.

## 🌟 Key Features

-   **Multimodal Neural Fusion**: Intelligent engine that combines text and image predictions using confidence-weighted logic (60% Text / 40% Image weight).
-   **Advanced Visual Analysis**:
    -   **Classification**: Uses Zero-Shot **CLIP** (openai/clip-vit-base-patch32) for highly accurate sentiment detection.
    -   **Explainability**: Generates **Grad-CAM** heatmaps using **ResNet-50** to visualize neural focus areas.
-   **Robust Text Analysis**: Supports three selectable models:
    -   HuggingFace Transformers (DistilBERT SST-2)
    -   Self-Trained Scikit-Learn (IMDb Dataset)
    -   VADER Lexical Sentiment Analyzer
-   **Professional Dashboard**:
    -   Built with **Next.js 15 (App Router)** and **Tailwind CSS**.
    -   Dynamic **Dark Mode** support.
    -   Interactive **Recharts** visualizations for confidence scores.
    -   Persistent **Local History** tracking (last 10 predictions).
    -   Fluid animations powered by **Framer Motion**.

---

## 🏗️ Project Architecture

```text
sentiment-project/
├── backend/                # Modular Flask API
│   ├── routes/             # API Endpoints (text, image, multimodal)
│   ├── services/           # Inference logic (Text, CLIP, ResNet, Fusion)
│   ├── models/             # Trained .joblib models
│   ├── utils/              # NLTK cleaning & helpers
│   └── app.py              # Entry point
├── frontend/               # Next.js 15 App
│   ├── app/                # Pages & Layouts
│   ├── components/         # UI Elements & Theme Toggles
│   └── public/             # Static Assets
├── requirements.txt        # Python backend dependencies
└── README.md
```

---

## 🚀 Getting Started

### 1. Backend Setup (Flask)
Requires **Python 3.10+**

```bash
# From the project root
cd sentiment_project

# Activate your virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the Analytical Engine
python backend/app.py
```
*The backend will be available at `http://localhost:5000`.*

### 2. Frontend Setup (Next.js)
Requires **Node.js 18+**

```bash
# Open a new terminal
cd sentiment_project/frontend

# Install dependencies
npm install

# Launch Development Server
npm run dev
```
*The dashboard will be available at `http://localhost:3000`.*

---

## 🛠️ Tech Stack

-   **Frontend**: Next.js, React, Tailwind CSS, Framer Motion, Recharts, Axios.
-   **Backend**: Flask, Flask-CORS, PyTorch, Transformers (HuggingFace), OpenCV, NLTK, Scikit-Learn.
-   **Models**: CLIP ViT-B/32, ResNet-50, DistilBERT, VADER.

---

## 📜 Usage
1.  Navigate to the **Upload** page.
2.  Enter the text you wish to analyze.
3.  Upload an image (JPG/PNG).
4.  Select your preferred Text Model.
5.  Click **Run Multimodal Analysis** to see the fused sentiment result and Grad-CAM heatmap.
