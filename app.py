from flask import Flask, request, jsonify
from ultralytics import YOLO
import os

app = Flask(__name__)

# Load YOLOv8 model (replace with your trained model path later)
model = YOLO("yolov8n.pt")

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/')
def home():
    return "🚀 Backend running for Small Object Detection!"

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'})

    file = request.files['file']
    file_path = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(file_path)

    # Run YOLO detection
    results = model(file_path)
    detections = results[0].boxes.data.tolist() if results[0].boxes is not None else []

    return jsonify({'detections': detections})

if __name__ == '__main__':
    app.run(debug=True)