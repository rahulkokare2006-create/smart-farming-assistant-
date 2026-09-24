# Smart Farming Assistant — Raspberry Pi Backend API Integration Guide

This document defines the exact contract between the React 19 / Vite frontend application and the Raspberry Pi Flask backend.

---

## 1. System Architecture

```
[ Phone / Android App / Web Dashboard ]
                 │
                 │ HTTP / Local Wi-Fi Network
                 ▼
        [ RASPBERRY PI GATEWAY ]
                 │
                 ├── Flask REST API (Port 5000)
                 ├── OpenCV Image Preprocessing (224x224 RGB, Blur Check)
                 ├── AI Disease Classifier (TensorFlow Lite / ONNX)
                 └── Environmental Sensors (Temperature, Humidity, Soil Moisture, Rain)
```

- The React application is deployed locally or run in a browser / Android WebCard.
- The crop photo is captured or selected **ON THE PHONE / DASHBOARD** and sent via HTTP `POST /scan` to the Raspberry Pi.
- The Raspberry Pi processes the photo with OpenCV + AI model, combines environmental sensor readings, and returns a JSON payload.

---

## 2. Configurable API Base URL

The API base URL is configured centrally in [`src/config/api.ts`](file:///C:/Users/Rahul%20kokare/OneDrive/Desktop/Smart%20Farming%20Assistant%20Website.2/src/config/api.ts):

```typescript
const PI_BASE_URL = "http://192.168.1.50:5000";
```

Farmers and developers can change this URL dynamically in the **Settings** view without rebuilding the application. The URL is saved in `localStorage` under the key `sfa_pi_base_url`.

---

## 3. Endpoints Contract Specification

### 3.1 Health Check: `GET /health`

Used by the React application every 5–10 seconds to monitor backend connection status.

- **URL**: `/health`
- **Method**: `GET`
- **Headers**: `Accept: application/json`

#### Successful Response (`200 OK`)
```json
{
  "status": "ok",
  "device": "raspberry-pi",
  "timestamp": "2026-09-05T01:08:46Z"
}
```

#### Error Response (`500 Internal Server Error` or Unreachable)
```json
{
  "status": "error",
  "message": "Gateway sensor subsystem failure"
}
```

---

### 3.2 Latest Sensor Readings: `GET /latest`

Returns real-time environmental metrics measured by sensors attached to the Raspberry Pi or gateway nodes.

- **URL**: `/latest`
- **Method**: `GET`

#### Successful Response (`200 OK`)
```json
{
  "timestamp": "2026-09-05T01:08:46Z",
  "temperature": 28.4,
  "humidity": 74.0,
  "soil_moisture": 41.0,
  "rain": false,
  "wetness_risk": 52,
  "dsv": 2,
  "accumulated_dsv": 18
}
```

#### Sensor Unavailable Standard
If a specific sensor is disconnected or returning invalid readings, return `null` for that metric:
```json
{
  "timestamp": "2026-09-05T01:08:46Z",
  "temperature": 28.4,
  "humidity": 74.0,
  "soil_moisture": null,
  "rain": false
}
```
*The React dashboard will explicitly render `"Sensor unavailable"` instead of `0` or fake numbers.*

---

### 3.3 Crop Image Scan & AI Inference: `POST /scan`

Receives an image file from the phone/dashboard, executes OpenCV preprocessing, runs AI inference, combines sensor data, and returns disease diagnosis & recommendations.

- **URL**: `/scan`
- **Method**: `POST`
- **Content-Type**: `multipart/form-data`
- **Form Field**: `image` (binary file stream, JPEG or PNG)

#### Example Curl Request
```bash
curl -X POST http://192.168.1.50:5000/scan \
  -F "image=@/path/to/tomato_leaf.jpg"
```

#### Successful Scan Response (`200 OK`)
```json
{
  "scan_id": "SCAN-20260905-001",
  "timestamp": "2026-09-05T01:08:46Z",
  "crop": "Tomato",
  "disease": "Early Blight",
  "risk": 72,
  "confidence": 0.87,
  "severity": "HIGH",
  "temperature": 28.4,
  "humidity": 74.0,
  "soil_moisture": 41.0,
  "rain": false,
  "recommendation": "Inspect affected lower leaves. Apply copper-based fungicide spray early morning.",
  "organic_remedy": "Spray Neem oil @ 5ml/liter water + Trichoderma viride bio-fungicide."
}
```

#### Healthy Leaf Response Example (`200 OK`)
```json
{
  "scan_id": "SCAN-20260905-002",
  "timestamp": "2026-09-05T01:08:46Z",
  "crop": "Tomato",
  "disease": "Healthy Leaf (No Symptoms Detected)",
  "risk": 10,
  "confidence": 0.95,
  "severity": "HEALTHY",
  "temperature": 26.2,
  "humidity": 58.0,
  "soil_moisture": 52.0,
  "rain": false,
  "recommendation": "Crop leaf appears healthy. Continue normal monitoring."
}
```

#### Error Response (`400 Bad Request` or `500 Server Error`)
```json
{
  "error": "No image file provided in field 'image'"
}
```

---

### 3.4 Fetch Scan Result by ID: `GET /scan/{scan_id}`

- **URL**: `/scan/{scan_id}`
- **Method**: `GET`

#### Response (`200 OK`)
Returns the scan result JSON structure corresponding to the requested `scan_id`.

---

## 4. CORS Setup on Raspberry Pi Flask Server

Because the React web application runs on port `8443` or `5173` while Flask runs on port `5000`, Cross-Origin Resource Sharing (CORS) MUST be enabled in Flask.

### Python Flask Example Implementation (`app.py`)

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import time
import uuid

app = Flask(__name__)
# Enable CORS for all routes and origins
CORS(app)

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "ok",
        "device": "raspberry-pi-4b",
        "timestamp": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    }), 200

@app.route('/latest', methods=['GET'])
def get_latest_sensors():
    # Read real sensors from DHT22 / ADC probes here
    return jsonify({
        "timestamp": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        "temperature": 28.4,
        "humidity": 74.0,
        "soil_moisture": 41.0,
        "rain": False,
        "wetness_risk": 52,
        "dsv": 2,
        "accumulated_dsv": 18
    }), 200

@app.route('/scan', methods=['POST'])
def process_crop_scan():
    if 'image' not in request.files:
        return jsonify({"error": "Missing image file in field 'image'"}), 400

    image_file = request.files['image']
    scan_id = f"SCAN-{int(time.time())}"

    # Save temporary image for OpenCV processing
    image_path = f"/tmp/{scan_id}.jpg"
    image_file.save(image_path)

    # Execute OpenCV preprocessing & AI model inference here
    # import cv2
    # img = cv2.imread(image_path)
    # resized = cv2.resize(img, (224, 224))

    return jsonify({
        "scan_id": scan_id,
        "timestamp": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        "crop": "Tomato",
        "disease": "Early Blight",
        "risk": 72,
        "confidence": 0.89,
        "severity": "HIGH",
        "temperature": 28.4,
        "humidity": 74.0,
        "soil_moisture": 41.0,
        "rain": False,
        "recommendation": "Inspect affected leaves. Spray copper fungicide in morning hours.",
        "organic_remedy": "Neem Oil @ 5ml/L + Trichoderma bio-fungicide"
    }), 200

if __name__ == '__main__':
    # Listen on all local network interfaces (0.0.0.0) on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
```
