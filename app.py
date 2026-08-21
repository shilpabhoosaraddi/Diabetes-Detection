from flask import Flask, request, jsonify, send_from_directory
import os
import cv2
import joblib
from model.feature_extractor import extract_features

app = Flask(__name__)

# Auto-detect BASE directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))      # backend folder
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend")    # go up → frontend

# Uploads folder
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Model path (inside backend/model/)
MODEL_PATH = os.path.join(BASE_DIR, "model", "lbp_glcm_svm.pkl")

# Load model
svm, scaler = joblib.load(MODEL_PATH)

label_map = {1: "DIABETIC", 0: "NON-DIABETIC"}


# --------------------------
# Serve Frontend
# --------------------------
@app.route("/")
def serve_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory(FRONTEND_DIR, path)


# --------------------------
# Prediction API
# --------------------------
@app.route("/predict", methods=["POST"])
def predict():

    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    save_path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(save_path)

    img = cv2.imread(save_path)
    if img is None:
        return jsonify({"error": "Invalid image"}), 400

    feat = extract_features(img).reshape(1, -1)
    feat_scaled = scaler.transform(feat)

    pred = svm.predict(feat_scaled)[0]
    conf = svm.predict_proba(feat_scaled)[0][pred] * 100

    return jsonify({
        "prediction": label_map[pred],
        "confidence": f"{conf:.2f}%"
    })


if __name__ == "__main__":
    print("🚀 Running at: http://127.0.0.1:5000/")
    app.run(debug=True)

