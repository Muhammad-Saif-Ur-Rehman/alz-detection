# MedWise - Alzheimer's Disease Detection System

An AI-powered web application for analyzing brain MRI scans with a Flask backend and a React frontend. The current codebase focuses on image upload, model inference, and result visualization.

## Overview

MedWise classifies MRI scans into four dementia severity levels:

- **Non-Demented** - No signs of cognitive impairment
- **Very Mild Demented** - Early-stage dementia indicators
- **Mild Demented** - Moderate cognitive decline
- **Moderate Demented** - Significant impairment

The backend loads the trained TensorFlow model from `backend/ai_models/` and exposes a small JSON API that the frontend consumes directly.

## Technology Stack

### Frontend

- **React 18** with TypeScript
- **Vite** for development and builds
- **Tailwind CSS** for styling
- **React Router** for navigation

### Backend

- **Flask 3.0** REST API
- **TensorFlow 2.20** for model inference
- **NumPy** and **Pillow** for image preprocessing
- **Flask-CORS** for browser access during development

## Project Structure

```text
alzheimer-detection/
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── lib/api.ts
│   │   ├── routes/DiseaseDetection.tsx
│   │   └── styles/global.css
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── ai_models/
│   │   └── custom_model_fyp.h5
│   └── Notebook/
│       └── *.ipynb
└── README.md
```

## Requirements

- **Node.js** 18+ and npm
- **Python** 3.11+
- **Conda** or another Python environment manager
- **Visual C++ Redistributable** on Windows if TensorFlow needs it

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd alzheimer-detection
```

### 2. Backend setup

```bash
cd backend
conda create -n alz-backend python=3.11 -y
conda activate alz-backend
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
```

## Running the Application

Run the backend and frontend in separate terminals.

### Backend

```bash
cd backend
conda activate alz-backend
python app.py
```

Backend runs at `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API Endpoints

### Health

```http
GET /api/health
```

### Hello

```http
GET /api/hello
```

### Models

```http
GET /api/models
```

### Predict

```http
POST /api/predict
Content-Type: multipart/form-data
```

Form fields:

- `image`: MRI scan image file
- `model`: model name, currently `custom`

Example response:

```json
{
  "success": true,
  "model": "custom",
  "predicted_class": "Non-Demented",
  "confidence": 0.992,
  "probabilities": {
    "Non-Demented": 0.992,
    "Mild Demented": 0.002,
    "Moderate Demented": 0.001,
    "Very Mild Demented": 0.005
  },
  "timestamp": "2026-04-29T12:00:00+00:00"
}
```

## Frontend Configuration

The frontend uses `http://localhost:5000` by default. Set `VITE_API_BASE` in a frontend `.env` file if you want to point at a different backend.

## Model Notes

The trained model is stored in `backend/ai_models/custom_model_fyp.h5`. The prediction flow expects an RGB image that can be resized to `128 x 128`.

## Training Resources

Training notebooks are available in `backend/Notebook/`:

- `fyp-custom-model.ipynb`
- `training-lenet-on-alzheimer-dataset.ipynb`
- `fyp-part1-resnet-model.ipynb`
- `finetuning-vgg16-on-alzheimer-dataset.ipynb`
- `training-mobilenetv2-on-alzheimer-dataset.ipynb`

## Troubleshooting

### TensorFlow import or DLL issues

If the backend fails to start because TensorFlow cannot load, install the Visual C++ Redistributable on Windows and restart the terminal.

### Port already in use

If port `5000` or `5173` is already occupied, stop the process using that port and restart the service.

### Model file missing

If prediction fails because the model cannot be loaded, confirm `backend/ai_models/custom_model_fyp.h5` exists and is readable.

## Notes

- The app is intended for research and educational use.
- Generated files such as environment folders, build outputs, and notebook checkpoints should stay out of version control.