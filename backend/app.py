import os
from datetime import datetime, timezone
from io import BytesIO

import numpy as np
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image

# Configure TensorFlow environment before any imports.
os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

load_dotenv()

_tf_load_model = None
_tf_import_error = None


def _get_tf_load_model():
    """Load TensorFlow lazily so the API can start even if import fails."""
    global _tf_load_model, _tf_import_error

    if _tf_load_model is None and _tf_import_error is None:
        try:
            from tensorflow.keras.models import load_model as tensorflow_load_model  # type: ignore

            _tf_load_model = tensorflow_load_model
        except Exception as exc:  # pragma: no cover - import failure path
            _tf_import_error = exc
            raise ImportError(str(exc)) from exc

    if _tf_import_error is not None:
        raise ImportError(str(_tf_import_error)) from _tf_import_error

    return _tf_load_model


def create_app():
    app = Flask(__name__)
    CORS(app)

    base_dir = os.path.abspath(os.path.dirname(__file__))
    models_dir = os.path.join(base_dir, "ai_models")

    app.model_paths = {
        "custom": os.path.join(models_dir, "custom_model_fyp.h5"),
    }
    app.models = {}

    def load_model_if_needed(model_name):
        """Load a model on demand and keep it cached on the Flask app."""
        if model_name in app.models:
            return app.models[model_name]

        model_path = app.model_paths.get(model_name)
        if not model_path:
            return None

        try:
            load_model_fn = _get_tf_load_model()
            model = load_model_fn(model_path)
            app.models[model_name] = model
            app.logger.info("Loaded %s model successfully", model_name)
            return model
        except ImportError:
            raise
        except Exception as exc:
            app.logger.error("Failed to load %s model: %s", model_name, exc)
            return None

    app.load_model_if_needed = load_model_if_needed  # type: ignore[attr-defined]

    @app.route("/api/hello", methods=["GET"])
    def hello():
        return jsonify(
            {
                "message": "Hello from Flask + TensorFlow!",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        )

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok"})

    @app.route("/api/models", methods=["GET"])
    def list_models():
        available_models = list(app.model_paths.keys())
        loaded_models = list(app.models.keys())
        return jsonify(
            {
                "models": available_models,
                "loaded": loaded_models,
                "count": len(available_models),
            }
        )

    @app.route("/api/predict", methods=["POST"])
    def predict():
        if "image" not in request.files:
            return jsonify({"error": "No image provided"}), 400

        model_name = request.form.get("model", "custom").strip().lower()
        if model_name not in app.model_paths:
            return jsonify(
                {
                    "error": "Model not found",
                    "details": f"Unsupported model: {model_name}",
                }
            ), 400

        try:
            model = app.load_model_if_needed(model_name)  # type: ignore[attr-defined]
        except ImportError as exc:
            return jsonify(
                {
                    "error": "TensorFlow initialization failed",
                    "details": str(exc),
                    "solution": "Install the TensorFlow runtime dependencies listed in backend/requirements.txt.",
                }
            ), 500

        if model is None:
            return jsonify(
                {
                    "error": "Failed to load model",
                    "details": "Model file exists but could not be loaded.",
                }
            ), 500

        try:
            image_file = request.files["image"]
            image = Image.open(BytesIO(image_file.read())).convert("RGB")
            image = image.resize((128, 128))
            image_array = np.array(image)

            if image_array.shape != (128, 128, 3):
                return jsonify(
                    {
                        "error": "Invalid image format",
                        "details": f"Expected RGB image, got shape {image_array.shape}",
                    }
                ), 400

            image_array = np.expand_dims(image_array, axis=0)
            predictions = model.predict(image_array)
            classes = ["Non-Demented", "Mild Demented", "Moderate Demented", "Very Mild Demented"]

            predicted_class_idx = int(np.argmax(predictions[0]))
            confidence = float(predictions[0][predicted_class_idx])
            predicted_class = classes[predicted_class_idx]
            probabilities = {classes[i]: float(predictions[0][i]) for i in range(len(classes))}
            timestamp = datetime.now(timezone.utc).isoformat()

            app.logger.info("Prediction made: %s (%0.2f%%)", predicted_class, confidence * 100)

            return jsonify(
                {
                    "success": True,
                    "model": "custom",
                    "predicted_class": predicted_class,
                    "confidence": confidence,
                    "probabilities": probabilities,
                    "timestamp": timestamp,
                }
            )
        except Exception as exc:
            app.logger.error("Prediction error: %s", exc)
            return jsonify({"error": str(exc)}), 500

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)


