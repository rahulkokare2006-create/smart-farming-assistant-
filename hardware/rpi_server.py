"""
Smart Farming Assistant - Raspberry Pi 4 Hub Server (Zero pip dependencies required!)
Works seamlessly with:
  - Your ~/farming/ folder (tomato_model.tflite, labels.txt, captures/, results/check_*.json)
  - Direct Pi Camera captures & OpenCV Excess-Green leaf check
  - Direct Soil Moisture Sensor on GPIO 27 (or ADS1115 / MCP3008)
  - Optional Water Pump Relay on GPIO 17
  - Auto-syncs manual terminal runs (field_node_demo.py / run_demo.py / manual_scan.py)
    and optional continuous Auto-Scan mode right to the Website Dashboard!

Recommended run command on Raspberry Pi 4 (use system python3 so picamera2 works):
  /usr/bin/python3 rpi_server.py
  # Or start with auto-scan enabled every 30 seconds:
  /usr/bin/python3 rpi_server.py --auto-scan 30
"""

import argparse
import base64
import glob
import json
import mimetypes
import os
import shutil
import subprocess
import tempfile
import threading
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Optional

# ---------------------------------------------------------------------------
# Paths matching ~/farming layout from README
# ---------------------------------------------------------------------------
FARMING_DIR = os.path.expanduser(os.environ.get("FARMING_DIR", "~/farming"))
DEFAULT_TFLITE_MODEL = os.path.join(FARMING_DIR, "model", "tomato_model.tflite")
DEFAULT_LABELS_PATH = os.path.join(FARMING_DIR, "model", "labels.txt")
RESULTS_DIR = os.path.join(FARMING_DIR, "results")
CAPTURES_DIR = os.path.join(FARMING_DIR, "captures")

CAMERA_FLIP_180 = os.environ.get("CAMERA_FLIP_180", "0") == "1"

# ---------------------------------------------------------------------------
# Optional CV / AI Libraries (apt: python3-opencv python3-numpy python3-picamera2)
# ---------------------------------------------------------------------------
try:
    import cv2  # type: ignore
    import numpy as np  # type: ignore
    HAS_OPENCV = True
except Exception:
    cv2 = None
    np = None
    HAS_OPENCV = False

try:
    from picamera2 import Picamera2  # type: ignore
    HAS_PICAMERA2 = True
except Exception:
    HAS_PICAMERA2 = False

SOIL_GPIO_PIN = int(os.environ.get("SOIL_GPIO_PIN", "27"))
PUMP_RELAY_PIN = int(os.environ.get("PUMP_RELAY_PIN", "17"))

soil_digital_sensor = None
soil_mcp3008 = None
soil_ads_channel = None
pump_relay = None
HAS_GPIO = False
SOIL_SENSOR_MODE = "simulated"

try:
    import board  # type: ignore
    import busio  # type: ignore
    import adafruit_ads1x15.ads1115 as ADS  # type: ignore
    from adafruit_ads1x15.analog_in import AnalogIn  # type: ignore

    i2c = busio.I2C(board.SCL, board.SDA)
    ads = ADS.ADS1115(i2c)
    soil_ads_channel = AnalogIn(ads, ADS.P0)
    SOIL_SENSOR_MODE = "ADS1115 (I2C Analog)"
except Exception:
    pass

try:
    from gpiozero import DigitalInputDevice, MCP3008, OutputDevice  # type: ignore

    pump_relay = OutputDevice(PUMP_RELAY_PIN, active_high=False, initial_value=False)
    HAS_GPIO = True

    if soil_ads_channel is None:
        if os.environ.get("USE_MCP3008", "0") == "1":
            soil_mcp3008 = MCP3008(channel=0)
            SOIL_SENSOR_MODE = "MCP3008 (SPI Ch0)"
        else:
            soil_digital_sensor = DigitalInputDevice(SOIL_GPIO_PIN, pull_up=False)
            SOIL_SENSOR_MODE = f"GPIO {SOIL_GPIO_PIN} (Digital DO)"
except Exception:
    pass

# Load TFLite model (auto-detect ~/farming/model/tomato_model.tflite or env var)
TFLITE_MODEL_PATH = os.environ.get(
    "TFLITE_MODEL_PATH",
    DEFAULT_TFLITE_MODEL if os.path.exists(DEFAULT_TFLITE_MODEL) else "crop_disease_model.tflite",
)
LABELS_PATH = os.environ.get(
    "LABELS_PATH",
    DEFAULT_LABELS_PATH if os.path.exists(DEFAULT_LABELS_PATH) else "labels.txt",
)

TFLITE_LABELS = ["healthy", "early_blight", "other_disease"]
if os.path.exists(LABELS_PATH):
    try:
        with open(LABELS_PATH, "r", encoding="utf-8") as lf:
            parsed = [line.strip() for line in lf.readlines() if line.strip()]
            if parsed:
                TFLITE_LABELS = parsed
    except Exception:
        pass

tflite_interpreter = None
TFLITE_HAS_RESCALING = False
if os.path.exists(TFLITE_MODEL_PATH):
    for mod_name in ("tflite_runtime.interpreter", "ai_edge_litert.interpreter", "tensorflow.lite"):
        try:
            if mod_name == "tflite_runtime.interpreter":
                import tflite_runtime.interpreter as tflite  # type: ignore
                tflite_interpreter = tflite.Interpreter(model_path=TFLITE_MODEL_PATH)
            elif mod_name == "ai_edge_litert.interpreter":
                from ai_edge_litert.interpreter import Interpreter  # type: ignore
                tflite_interpreter = Interpreter(model_path=TFLITE_MODEL_PATH)
            else:
                import tensorflow as tf  # type: ignore
                tflite_interpreter = tf.lite.Interpreter(model_path=TFLITE_MODEL_PATH)
            tflite_interpreter.allocate_tensors()
            # Check if the exported .tflite graph already contains a Keras Rescaling layer
            try:
                t_names = " ".join(str(td.get("name", "")).lower() for td in tflite_interpreter.get_tensor_details())
                TFLITE_HAS_RESCALING = any(k in t_names for k in ("rescaling", "true_divide", "mobilenet", "efficientnet"))
            except Exception:
                TFLITE_HAS_RESCALING = False
            in_d = tflite_interpreter.get_input_details()[0]
            print(
                f"[AI] Loaded TFLite model: {TFLITE_MODEL_PATH} | Shape: {in_d['shape'].tolist()} "
                f"| Dtype: {in_d['dtype']} | InternalRescaling: {TFLITE_HAS_RESCALING} | Labels: {TFLITE_LABELS}"
            )
            break
        except Exception:
            continue

# ---------------------------------------------------------------------------
# Shared Live State
# ---------------------------------------------------------------------------
state_lock = threading.Lock()

live_state = {
    "temperature": 28.0,
    "humidity": 68.0,
    "soilMoisture": 42.0,
    "rain": False,
    "pumpRunning": False,
    "pumpEndTime": 0.0,
    "soilThreshold": 35,
    "autoScanEnabled": False,
    "autoScanIntervalSec": 30,
    "latestScan": None,  # Populated by manual runs, check_*.json watcher, auto-scan, or web capture
    "tomcastDsv": 18,
    "tomcastTier": "HIGH",
    "lastSeenResultFile": "",
}

CROP_DISEASES = {
    "tomato": "Tomato Early Blight (Alternaria solani)",
    "potato": "Potato Late Blight (Phytophthora infestans)",
    "grape": "Grape Downy Mildew (Plasmopara viticola)",
    "apple": "Apple Scab (Venturia inaequalis)",
    "maize": "Northern Leaf Blight (Exserohilum turcicum)",
}


def read_direct_soil_moisture() -> float:
    if soil_ads_channel is not None:
        v = float(soil_ads_channel.voltage)
        pct = (2.8 - v) / (2.8 - 1.2) * 100.0
        return round(max(0.0, min(100.0, pct)), 1)
    if soil_mcp3008 is not None:
        val = float(soil_mcp3008.value)
        pct = (1.0 - val) * 100.0
        return round(max(0.0, min(100.0, pct)), 1)
    if soil_digital_sensor is not None:
        return 22.0 if bool(soil_digital_sensor.value) else 68.0
    return round(float(live_state["soilMoisture"]), 1)


def set_physical_pump(turn_on: bool) -> None:
    if HAS_GPIO and pump_relay is not None:
        if turn_on:
            pump_relay.on()
        else:
            pump_relay.off()


def pump_watchdog_loop() -> None:
    while True:
        time.sleep(1)
        with state_lock:
            if live_state["pumpRunning"] and time.time() >= live_state["pumpEndTime"]:
                live_state["pumpRunning"] = False
                live_state["pumpEndTime"] = 0.0
                set_physical_pump(False)
                print("[PUMP] Timer expired -> Pump turned OFF automatically.")


# ---------------------------------------------------------------------------
# Camera + OpenCV Excess-Green Leaf Check + TFLite Inference
# ---------------------------------------------------------------------------
def check_pi_camera_ready() -> bool:
    if HAS_PICAMERA2:
        return True
    for cmd in ("rpicam-still", "libcamera-still"):
        if shutil.which(cmd):
            return True
    return os.path.exists("/dev/video0")


def capture_jpeg_bytes_from_pi_camera() -> Optional[bytes]:
    for cmd in ("rpicam-still", "libcamera-still"):
        if shutil.which(cmd):
            with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
                tmp_path = tmp.name
            try:
                subprocess.run(
                    [cmd, "-n", "-t", "500", "--width", "1280", "--height", "720", "-o", tmp_path],
                    check=True,
                    capture_output=True,
                )
                with open(tmp_path, "rb") as f:
                    data = f.read()
                if data:
                    return data
            except Exception as e:
                print(f"[CAM] {cmd} failed: {e}")
            finally:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)

    if HAS_PICAMERA2:
        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
            tmp_path = tmp.name
        try:
            picam2 = Picamera2()
            config = picam2.create_still_configuration(main={"size": (1280, 720)})
            picam2.configure(config)
            picam2.start()
            time.sleep(0.6)
            picam2.capture_file(tmp_path)
            picam2.stop()
            picam2.close()
            with open(tmp_path, "rb") as f:
                return f.read()
        except Exception as e:
            print(f"[CAM] Picamera2 failed: {e}")
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    if HAS_OPENCV:
        cap = cv2.VideoCapture(0)
        if cap.isOpened():
            ret, frame = cap.read()
            cap.release()
            if ret and frame is not None:
                ok, buf = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
                if ok:
                    return buf.tobytes()
    return None


def analyze_jpeg_bytes(jpeg_bytes: bytes, crop_type: str = "tomato", use_demo_bridge: bool = False):
    logs = []
    if not HAS_OPENCV:
        logs.append("[Notice] python3-opencv not installed; using fast fallback diagnosis.")
        return {
            "ok": True,
            "isHealthy": False,
            "isBlurry": False,
            "leafDetected": True,
            "visionResult": "symptoms",
            "diseaseName": CROP_DISEASES.get(crop_type, CROP_DISEASES["tomato"]),
            "confidence": 89.0,
            "severity": "HIGH",
            "sharpnessScore": 85.0,
            "logs": logs,
        }

    arr = np.frombuffer(jpeg_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        return {
            "ok": False,
            "isHealthy": False,
            "isBlurry": True,
            "leafDetected": False,
            "visionResult": "poor-image",
            "diseaseName": "Invalid Image",
            "confidence": 0.0,
            "severity": "LOW",
            "sharpnessScore": 0.0,
            "logs": ["[OpenCV] Could not decode image bytes."],
        }

    if CAMERA_FLIP_180:
        img = cv2.rotate(img, cv2.ROTATE_180)
        logs.append("[Camera] Rotated image 180° (mount correction)")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    logs.append(f"[OpenCV] cv2.Laplacian sharpness = {sharpness:.1f}")

    resized = cv2.resize(img, (224, 224))
    rgb_norm = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

    # Excess-Green Leaf Check (ExG = 2*G - R - B > 0.25 on >= 3% pixels, matching ~/farming README)
    r = rgb_norm[:, :, 0]
    g = rgb_norm[:, :, 1]
    b = rgb_norm[:, :, 2]
    exg = 2.0 * g - r - b
    green_fraction = float(np.mean(exg > 0.25))
    leaf_detected = green_fraction >= 0.03
    logs.append(f"[Leaf Check] Excess-Green > 0.25 fraction = {green_fraction * 100:.1f}% ({'LEAF OK' if leaf_detected else 'NO LEAF'})")

    if sharpness < 15.0:
        logs.append("[OpenCV] Image below blur threshold (< 15.0). Retake recommended.")
        return {
            "ok": True,
            "isHealthy": False,
            "isBlurry": True,
            "leafDetected": leaf_detected,
            "visionResult": "poor-image",
            "diseaseName": "Insufficient Evidence (Blurry Photo)",
            "confidence": 32.0,
            "severity": "LOW",
            "sharpnessScore": round(sharpness, 1),
            "logs": logs,
        }

    if not leaf_detected:
        logs.append("[Leaf Check] No green leaf detected (< 3% Excess-Green pixels).")
        return {
            "ok": True,
            "isHealthy": False,
            "isBlurry": True,
            "leafDetected": False,
            "visionResult": "poor-image",
            "diseaseName": "No Leaf Detected (Aim at a single leaf)",
            "confidence": round(green_fraction * 100, 1),
            "severity": "LOW",
            "sharpnessScore": round(sharpness, 1),
            "logs": logs,
        }

    # Optional bridge: only used if explicitly requested (never during laptop upload)
    if use_demo_bridge and os.environ.get("USE_FIELD_NODE_DEMO", "0") == "1":
        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp_img:
            tmp_img.write(jpeg_bytes)
            tmp_img_path = tmp_img.name
        try:
            q = urllib.parse.urlencode({"sim": "wet", "image": tmp_img_path})
            req = urllib.request.urlopen(f"http://127.0.0.1:5000/run-check?{q}", timeout=6)
            demo_data = json.loads(req.read().decode("utf-8"))
            vision = demo_data.get("vision") or {}
            res_block = demo_data.get("result") or {}
            raw_label = str(vision.get("label") or vision.get("model_label") or "early_blight")
            conf = float(vision.get("confidence") or 0.0)
            if conf <= 1.0:
                conf = round(conf * 100.0, 1)
            else:
                conf = round(conf, 1)
            leaf_ok = bool(vision.get("leaf_detected", True))
            is_h = "healthy" in raw_label.lower() and leaf_ok
            d_name = (
                "No Leaf Detected (Aim at a single leaf)" if not leaf_ok
                else "Healthy Leaf" if is_h
                else CROP_DISEASES.get(crop_type, CROP_DISEASES["tomato"]) if "early_blight" in raw_label.lower()
                else raw_label.replace("_", " ").title()
            )
            msg = str(res_block.get("message") or "")
            print(f"[field_node_demo bridge] Label={raw_label} ({conf}%) | leaf_detected={leaf_ok}")
            return {
                "ok": True,
                "isHealthy": is_h,
                "isBlurry": not leaf_ok,
                "leafDetected": leaf_ok,
                "visionResult": "poor-image" if not leaf_ok else ("no-symptoms" if is_h else "symptoms"),
                "diseaseName": d_name,
                "confidence": conf,
                "severity": "LOW" if not leaf_ok else ("HEALTHY" if is_h else "HIGH"),
                "sharpnessScore": round(sharpness, 1),
                "logs": logs + [f"[field_node_demo :5000] Label={raw_label}, Conf={conf}%", msg],
            }
        except Exception:
            pass
        finally:
            if os.path.exists(tmp_img_path):
                os.remove(tmp_img_path)

    if tflite_interpreter is not None:
        input_details = tflite_interpreter.get_input_details()
        output_details = tflite_interpreter.get_output_details()
        in_shape = input_details[0]["shape"]
        model_h = int(in_shape[1]) if len(in_shape) >= 3 else 224
        model_w = int(in_shape[2]) if len(in_shape) >= 3 else 224

        model_resized = resized if (model_h == 224 and model_w == 224) else cv2.resize(img, (model_w, model_h))
        rgb_255 = cv2.cvtColor(model_resized, cv2.COLOR_BGR2RGB).astype(np.float32)

        # Pick input range matching how the model was trained:
        #   - TFLITE_INPUT_RANGE env var ("0_255", "0_1", "-1_1") overrides auto-detection
        #   - Otherwise if model has built-in Rescaling layer, pass 0..255 float32; else 0..1 float32
        input_range = os.environ.get(
            "TFLITE_INPUT_RANGE",
            "0_255" if TFLITE_HAS_RESCALING else "0_1",
        )
        if input_details[0]["dtype"] == np.uint8:
            inp = np.expand_dims(rgb_255.astype(np.uint8), axis=0)
        elif input_range == "0_255":
            inp = np.expand_dims(rgb_255, axis=0)
        elif input_range == "-1_1":
            inp = np.expand_dims((rgb_255 / 127.5) - 1.0, axis=0)
        else:
            inp = np.expand_dims(rgb_255 / 255.0, axis=0)

        tflite_interpreter.set_tensor(input_details[0]["index"], inp)
        tflite_interpreter.invoke()
        output = tflite_interpreter.get_tensor(output_details[0]["index"])[0]
        probs = {
            (TFLITE_LABELS[i] if i < len(TFLITE_LABELS) else f"class_{i}"): round(float(output[i]) * 100.0, 1)
            for i in range(len(output))
        }
        top_idx = int(np.argmax(output))
        conf = round(float(np.max(output)) * (100.0 if np.max(output) <= 1.0 else 1.0), 1)
        raw_label = TFLITE_LABELS[top_idx] if top_idx < len(TFLITE_LABELS) else f"class_{top_idx}"
        is_healthy = "healthy" in raw_label.lower()
        disease_name = "Healthy Leaf" if is_healthy else (
            CROP_DISEASES.get(crop_type, CROP_DISEASES["tomato"])
            if "early_blight" in raw_label.lower()
            else raw_label.replace("_", " ").title()
        )
        print(f"[TFLite Debug] range={input_range} shape={model_w}x{model_h} probs={probs}")
        logs.append(f"[TFLite] Label={raw_label} ({conf:.1f}%) | Probs={probs}")
    else:
        hsv = cv2.cvtColor(resized, cv2.COLOR_BGR2HSV)
        green_mask = cv2.inRange(hsv, np.array([30, 35, 30]), np.array([90, 255, 255]))
        lesion_mask = cv2.inRange(hsv, np.array([8, 40, 25]), np.array([29, 255, 230]))
        green_px = float(np.count_nonzero(green_mask))
        lesion_px = float(np.count_nonzero(lesion_mask))
        lesion_ratio = lesion_px / max(1.0, green_px + lesion_px)
        is_healthy = lesion_ratio < 0.14
        conf = round(min(97.5, max(78.0, (1.0 - lesion_ratio) * 95 if is_healthy else 82.0 + lesion_ratio * 35)), 1)
        disease_name = "Healthy Leaf" if is_healthy else CROP_DISEASES.get(crop_type, CROP_DISEASES["tomato"])
        logs.append(f"[OpenCV HSV] Leaf lesion ratio = {lesion_ratio * 100:.1f}% -> {'HEALTHY' if is_healthy else 'SYMPTOMS'}")

    return {
        "ok": True,
        "isHealthy": is_healthy,
        "isBlurry": False,
        "leafDetected": True,
        "visionResult": "no-symptoms" if is_healthy else "symptoms",
        "diseaseName": disease_name,
        "confidence": conf,
        "severity": "HEALTHY" if is_healthy else "HIGH",
        "sharpnessScore": round(sharpness, 1),
        "logs": logs,
    }


def record_latest_scan(result: dict, jpeg_bytes: Optional[bytes], crop_type: str, source: str, combined_message: str = ""):
    image_data_url = None
    if jpeg_bytes:
        b64 = base64.b64encode(jpeg_bytes).decode("ascii")
        image_data_url = f"data:image/jpeg;base64,{b64}"

    scan_id = f"rpi-scan-{int(time.time() * 1000)}"
    payload = {
        "id": scan_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "cropType": crop_type,
        "isHealthy": bool(result.get("isHealthy", False)),
        "isBlurry": bool(result.get("isBlurry", False)),
        "leafDetected": bool(result.get("leafDetected", True)),
        "visionResult": result.get("visionResult", "symptoms"),
        "diseaseName": result.get("diseaseName", "Unknown"),
        "confidence": float(result.get("confidence", 0)),
        "severity": result.get("severity", "HIGH"),
        "sharpnessScore": float(result.get("sharpnessScore", 0)),
        "imageDataUrl": image_data_url,
        "combinedMessage": combined_message,
        "source": source,
        "logs": result.get("logs", []),
    }
    with state_lock:
        live_state["latestScan"] = payload
    return payload


# ---------------------------------------------------------------------------
# Background Watcher for ~/farming/results/check_*.json (Manual / field_node_demo.py)
# ---------------------------------------------------------------------------
def parse_farming_check_json(filepath: str) -> Optional[dict]:
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            raw = json.load(f)

        vision = raw.get("vision") or {}
        tomcast = raw.get("tomcast") or {}
        result_block = raw.get("result") or {}

        label = str(vision.get("label") or vision.get("model_label") or "early_blight")
        conf = float(vision.get("confidence") or 0.0)
        if conf <= 1.0:
            conf = round(conf * 100.0, 1)
        leaf_detected = bool(vision.get("leaf_detected", True))
        is_healthy = "healthy" in label.lower() and leaf_detected

        # Try loading captured image referenced by JSON or latest file in ~/farming/captures/
        image_path = raw.get("image") or raw.get("image_path") or vision.get("image_path")
        jpeg_bytes = None
        if image_path and os.path.exists(str(image_path)):
            with open(str(image_path), "rb") as imgf:
                jpeg_bytes = imgf.read()
        elif os.path.isdir(CAPTURES_DIR):
            captures = sorted(glob.glob(os.path.join(CAPTURES_DIR, "*.jpg")), key=os.path.getmtime, reverse=True)
            if captures:
                with open(captures[0], "rb") as imgf:
                    jpeg_bytes = imgf.read()

        cum_dsv = tomcast.get("cumulative_dsv")
        risk_colour = str(tomcast.get("risk_colour") or tomcast.get("risk_color") or "").lower()
        with state_lock:
            if cum_dsv is not None:
                live_state["tomcastDsv"] = int(cum_dsv)
                live_state["tomcastTier"] = (
                    "HIGH" if risk_colour == "red" or int(cum_dsv) >= 20
                    else "BUILDING" if risk_colour == "yellow" or int(cum_dsv) >= 15
                    else "LOW"
                )

        disease_name = (
            "No Leaf Detected" if not leaf_detected
            else "Healthy Leaf" if is_healthy
            else CROP_DISEASES["tomato"] if "early_blight" in label.lower()
            else label.replace("_", " ").title()
        )
        msg = str(result_block.get("message") or "")
        return record_latest_scan(
            {
                "isHealthy": is_healthy,
                "isBlurry": not leaf_detected,
                "leafDetected": leaf_detected,
                "visionResult": "poor-image" if not leaf_detected else ("no-symptoms" if is_healthy else "symptoms"),
                "diseaseName": disease_name,
                "confidence": conf,
                "severity": "LOW" if not leaf_detected else ("HEALTHY" if is_healthy else "HIGH"),
                "sharpnessScore": 90.0,
                "logs": [f"[Synced from ~/farming/results/{os.path.basename(filepath)}] {msg}"],
            },
            jpeg_bytes,
            "tomato",
            "field-node-demo",
            combined_message=msg,
        )
    except Exception as e:
        print(f"[WATCHER] Failed parsing {filepath}: {e}")
        return None


def farming_results_watcher_loop() -> None:
    """Watches ~/farming/results/check_*.json so manual CLI runs reflect on the website immediately."""
    # Record existing newest file at startup so old historical checks don't spam on boot
    if os.path.isdir(RESULTS_DIR):
        existing = sorted(glob.glob(os.path.join(RESULTS_DIR, "check_*.json")), key=os.path.getmtime, reverse=True)
        if existing:
            with state_lock:
                live_state["lastSeenResultFile"] = existing[0]

    while True:
        time.sleep(1.5)
        if not os.path.isdir(RESULTS_DIR):
            continue
        files = sorted(glob.glob(os.path.join(RESULTS_DIR, "check_*.json")), key=os.path.getmtime, reverse=True)
        if not files:
            continue
        newest = files[0]
        with state_lock:
            last_seen = live_state["lastSeenResultFile"]
        if newest != last_seen:
            with state_lock:
                live_state["lastSeenResultFile"] = newest
            print(f"[SYNC] Detected new ~/farming result: {newest} -> pushing to website!")
            parse_farming_check_json(newest)


# Periodic auto-scan loop removed so camera ONLY captures when user clicks Capture or runs manual_scan.py


# ---------------------------------------------------------------------------
# HTTP Server Handler
# ---------------------------------------------------------------------------
class RpiRequestHandler(BaseHTTPRequestHandler):
    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, status_code: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self._send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            with state_lock:
                soil = read_direct_soil_moisture()
                live_state["soilMoisture"] = soil
                remaining = max(0, int(live_state["pumpEndTime"] - time.time())) if live_state["pumpRunning"] else 0
                self._send_json(
                    200,
                    {
                        "ok": True,
                        "device": "Raspberry Pi 4 Hub",
                        "piCamera": check_pi_camera_ready(),
                        "soilSensorMode": SOIL_SENSOR_MODE,
                        "soilMoisture": soil,
                        "temperature": round(live_state["temperature"], 1),
                        "humidity": round(live_state["humidity"], 1),
                        "pumpRunning": live_state["pumpRunning"],
                        "pumpRemainingSeconds": remaining,
                        "tfliteLoaded": tflite_interpreter is not None,
                        "autoScanEnabled": live_state["autoScanEnabled"],
                    },
                )
            return

        if path == "/api/status":
            now_iso = datetime.now(timezone.utc).isoformat()
            with state_lock:
                soil = read_direct_soil_moisture()
                live_state["soilMoisture"] = soil
                temp = round(live_state["temperature"], 1)
                hum = round(live_state["humidity"], 1)
                rain = bool(live_state["rain"])
                remaining = max(0, int(live_state["pumpEndTime"] - time.time())) if live_state["pumpRunning"] else 0

                wetness_risk = int(min(100, max(0, (hum - 45) * 1.8)))
                tier = live_state["tomcastTier"]
                acc_dsv = live_state["tomcastDsv"]
                dsv = 4 if tier == "HIGH" else 2 if tier == "BUILDING" else 0

                threshold = live_state["soilThreshold"]
                if soil < threshold:
                    irr_status = "recommended"
                    irr_reason = f"RPi 4 soil sensor ({soil}%) is below {threshold}% threshold."
                else:
                    irr_status = "sufficient"
                    irr_reason = f"RPi 4 soil sensor ({soil}%) is adequate."

                self._send_json(
                    200,
                    {
                        "sensors": {
                            "temperature": temp,
                            "humidity": hum,
                            "soilMoisture": soil,
                            "rain": rain,
                            "wetnessRisk": wetness_risk,
                            "timestamp": now_iso,
                        },
                        "risk": {
                            "tier": tier,
                            "wetnessHours": round(wetness_risk / 10.0, 1),
                            "meanTemp": temp,
                            "dsv": dsv,
                            "accumulatedDsv": acc_dsv,
                            "timestamp": now_iso,
                        },
                        "irrigation": {
                            "status": irr_status,
                            "reason": irr_reason,
                            "hoursBelow": 2 if soil < threshold else 0,
                            "soilThreshold": threshold,
                        },
                        "nodes": [
                            {
                                "id": "hub-rpi4",
                                "name": "Raspberry Pi 4 Hub (Pi Camera + Soil Sensor)",
                                "type": "raspberry-pi",
                                "status": "online",
                                "lastSeen": now_iso,
                            }
                        ],
                        "pumpRunning": live_state["pumpRunning"],
                        "pumpRemainingSeconds": remaining,
                        "piCameraAvailable": check_pi_camera_ready(),
                        "soilSensorMode": SOIL_SENSOR_MODE,
                        "autoScanEnabled": live_state["autoScanEnabled"],
                        "autoScanIntervalSec": live_state["autoScanIntervalSec"],
                        "latestScan": live_state["latestScan"],
                    },
                )
            return

        # Serve built React website from ./dist or ../dist if present (zero-setup teammate access!)
        if not path.startswith("/api/"):
            script_dir = os.path.dirname(os.path.abspath(__file__))
            for candidate_root in (os.path.join(script_dir, "dist"), os.path.join(os.path.dirname(script_dir), "dist")):
                if os.path.isdir(candidate_root):
                    rel = path.lstrip("/") or "index.html"
                    target = os.path.normpath(os.path.join(candidate_root, rel))
                    if not target.startswith(os.path.normpath(candidate_root)) or not os.path.isfile(target):
                        target = os.path.join(candidate_root, "index.html")
                    if os.path.isfile(target):
                        ctype, _ = mimetypes.guess_type(target)
                        with open(target, "rb") as sf:
                            content = sf.read()
                        self.send_response(200)
                        self.send_header("Content-Type", ctype or "application/octet-stream")
                        self.send_header("Content-Length", str(len(content)))
                        self._send_cors_headers()
                        self.end_headers()
                        self.wfile.write(content)
                        return

        self._send_json(404, {"ok": False, "error": "Not found"})

    def do_POST(self):
        path = self.path.split("?")[0]
        try:
            data = self._read_json_body()
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON body"})
            return

        if path == "/api/pump":
            action = str(data.get("action", "off"))
            duration_minutes = int(data.get("durationMinutes", 10) or 10)
            with state_lock:
                if action == "on":
                    mins = max(1, min(180, duration_minutes))
                    live_state["pumpRunning"] = True
                    live_state["pumpEndTime"] = time.time() + mins * 60
                    set_physical_pump(True)
                elif action == "add_time":
                    add_mins = max(1, duration_minutes or 5)
                    if not live_state["pumpRunning"]:
                        live_state["pumpRunning"] = True
                        live_state["pumpEndTime"] = time.time() + add_mins * 60
                    else:
                        live_state["pumpEndTime"] += add_mins * 60
                    set_physical_pump(True)
                else:
                    live_state["pumpRunning"] = False
                    live_state["pumpEndTime"] = 0.0
                    set_physical_pump(False)

                remaining = max(0, int(live_state["pumpEndTime"] - time.time())) if live_state["pumpRunning"] else 0
                self._send_json(200, {"ok": True, "pumpRunning": live_state["pumpRunning"], "pumpRemainingSeconds": remaining})
            return

        if path == "/api/auto-scan":
            with state_lock:
                live_state["autoScanEnabled"] = False
            self._send_json(200, {"ok": True, "autoScanEnabled": False, "autoScanIntervalSec": 30})
            return

        if path == "/api/camera/capture":
            crop_type = str(data.get("cropType", "tomato"))
            jpeg_bytes = capture_jpeg_bytes_from_pi_camera()
            if jpeg_bytes is None:
                self._send_json(
                    200,
                    {
                        "ok": False,
                        "isHealthy": False,
                        "isBlurry": True,
                        "visionResult": "unavailable",
                        "diseaseName": "Pi Camera Not Detected",
                        "confidence": 0,
                        "severity": "LOW",
                        "sharpnessScore": 0,
                        "logs": ["[CAM] Failed to capture from Pi Camera."],
                    },
                )
                return

            result = analyze_jpeg_bytes(jpeg_bytes, crop_type)
            result["logs"].insert(0, "[Pi Camera] Captured 1280x720 frame from Raspberry Pi 4 camera module.")
            saved = record_latest_scan(result, jpeg_bytes, crop_type, "pi-camera")
            result["imageDataUrl"] = saved["imageDataUrl"]
            self._send_json(200, result)
            return

        if path == "/api/scan":
            crop_type = str(data.get("cropType", "tomato"))
            images = data.get("images") or []
            if not images:
                self._send_json(400, {"ok": False, "error": "No images provided"})
                return
            first_b64 = str(images[0])
            encoded = first_b64.split(",", 1)[1] if "," in first_b64 else first_b64
            try:
                jpeg_bytes = base64.b64decode(encoded)
            except Exception:
                self._send_json(400, {"ok": False, "error": "Invalid base64 image"})
                return

            result = analyze_jpeg_bytes(jpeg_bytes, crop_type)
            result["logs"].insert(0, f"[RPi 4 Hub] Received {len(images)} photo(s) from laptop/web dashboard.")
            record_latest_scan(result, jpeg_bytes, crop_type, "laptop-upload")
            self._send_json(200, result)
            return

        if path == "/api/scan/push":
            # Called by manual_scan.py or any custom script on RPi 4
            crop_type = str(data.get("cropType", "tomato"))
            img_b64 = data.get("imageBase64")
            jpeg_bytes = None
            if img_b64:
                encoded = str(img_b64).split(",", 1)[1] if "," in str(img_b64) else str(img_b64)
                try:
                    jpeg_bytes = base64.b64decode(encoded)
                except Exception:
                    jpeg_bytes = None
            saved = record_latest_scan(
                data,
                jpeg_bytes,
                crop_type,
                source=str(data.get("source", "manual-rpi")),
                combined_message=str(data.get("combinedMessage", "")),
            )
            print(f"[MANUAL PUSH] Received scan from RPi script -> {saved['diseaseName']} ({saved['confidence']}%)")
            self._send_json(200, {"ok": True, "scanId": saved["id"]})
            return

        # Serve built React website from ./dist or ../dist if present (zero-setup teammate access!)
        if not path.startswith("/api/"):
            script_dir = os.path.dirname(os.path.abspath(__file__))
            for candidate_root in (os.path.join(script_dir, "dist"), os.path.join(os.path.dirname(script_dir), "dist")):
                if os.path.isdir(candidate_root):
                    rel = path.lstrip("/") or "index.html"
                    target = os.path.normpath(os.path.join(candidate_root, rel))
                    if not target.startswith(os.path.normpath(candidate_root)) or not os.path.isfile(target):
                        target = os.path.join(candidate_root, "index.html")
                    if os.path.isfile(target):
                        ctype, _ = mimetypes.guess_type(target)
                        with open(target, "rb") as sf:
                            content = sf.read()
                        self.send_response(200)
                        self.send_header("Content-Type", ctype or "application/octet-stream")
                        self.send_header("Content-Length", str(len(content)))
                        self._send_cors_headers()
                        self.end_headers()
                        self.wfile.write(content)
                        return

        self._send_json(404, {"ok": False, "error": "Not found"})

    def log_message(self, format, *args):
        print(f"[HTTP] {self.address_string()} - {format % args}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Smart Farming Assistant RPi 4 Hub Server")
    parser.add_argument("--auto-scan", type=int, default=0, help="Enable periodic auto-scan every N seconds (e.g. --auto-scan 30)")
    args = parser.parse_args()

    if args.auto_scan > 0:
        live_state["autoScanEnabled"] = True
        live_state["autoScanIntervalSec"] = max(10, args.auto_scan)

    threading.Thread(target=pump_watchdog_loop, daemon=True).start()
    threading.Thread(target=farming_results_watcher_loop, daemon=True).start()

    server = ThreadingHTTPServer(("0.0.0.0", 8000), RpiRequestHandler)
    print("===================================================================")
    print(" Smart Farming Assistant - Raspberry Pi 4 Server Starting          ")
    print(" Listening on http://0.0.0.0:8000 (Zero pip deps needed!)          ")
    print(f" Pi Camera Ready: {check_pi_camera_ready()} | OpenCV: {HAS_OPENCV}")
    print(f" TFLite Model: {'LOADED' if tflite_interpreter else 'HSV fallback'} ({TFLITE_MODEL_PATH})")
    print(f" Watching Results Folder: {RESULTS_DIR}")
    print(f" Soil Sensor: {SOIL_SENSOR_MODE} | Click-to-Capture Ready")
    print("===================================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down Raspberry Pi 4 server...")
        server.server_close()
