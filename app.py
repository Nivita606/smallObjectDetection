from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from ultralytics import YOLO
import os
import uuid
from PIL import Image

app = Flask(__name__)
CORS(app)   # Enable CORS for frontend communication

# Load YOLOv8 model
model = YOLO("yolov8n.pt")

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route('/')
def home():
    return "🚀 Backend running for Small Object Detection!"

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({"error": "No file uploaded"})

    file = request.files['file']

    # Create unique file ID
    file_id = str(uuid.uuid4())
    input_path = os.path.join(UPLOAD_FOLDER, f"{file_id}.jpg")
    output_path = os.path.join(UPLOAD_FOLDER, f"{file_id}_result.jpg")

    file.save(input_path)

    # Run YOLO detection
    results = model(input_path)

    # Save image with detections
    result_img = results[0].plot()   # numpy array with boxes
    Image.fromarray(result_img).save(output_path)

    # Return resulting image
    return send_file(output_path, mimetype="image/jpeg")

if __name__ == '__main__':
    app.run(debug=True)
