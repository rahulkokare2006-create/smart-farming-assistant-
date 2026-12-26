# Connecting Raspberry Pi 4 (`~/farming`) + Soil Moisture Sensor + Pi Camera

Your website integrates directly with your existing `~/farming/` setup (model + captures + results) over Wi-Fi, with **zero `pip install` dependencies**.

```text
[Pi Camera + ~/farming/model/tomato_model.tflite] ---> [Raspberry Pi 4 (rpi_server.py :8000)] <---> [Website]
[Soil Moisture Sensor (GPIO 27)] --------------------> [Raspberry Pi 4]
[Manual CLI: field_node_demo.py / manual_scan.py] ---> [Auto-Synced to Website Every 3s!]
```

---

## Step 1: Run on Raspberry Pi 4 (Use `/usr/bin/python3` so `picamera2` works)

Copy `hardware/rpi_server.py` (and `hardware/manual_scan.py` if you want 1-command terminal scans) into `/home/rahulkokare/farming/` (or anywhere on the Pi).

Start the server (auto-detects `~/farming/model/tomato_model.tflite` & watches `~/farming/results/check_*.json`):
```bash
/usr/bin/python3 rpi_server.py
```

Or start with **continuous Auto-Scan** every 30 seconds:
```bash
/usr/bin/python3 rpi_server.py --auto-scan 30
```

*(If your Pi Camera mount saves upside-down photos, run with `CAMERA_FLIP_180=1 /usr/bin/python3 rpi_server.py`!)*

---

## Step 2: 3 Ways Leaf Scans Reflect on the Website Automatically

1. **From Your Laptop/Phone (`Plant Scan`):**
   - Upload a photo from your laptop or click **🍓 Capture with RPi 4 Pi Camera**.
2. **Continuous Auto-Scan on RPi 4:**
   - Toggle **▶️ Start Auto-Scan** right inside **Plant Scan** on the website (every 15s / 30s / 60s), or launch with `--auto-scan 30`.
3. **Manual Terminal Runs on RPi 4 (Auto-Reflected on Website!):**
   - Whenever you run your existing `field_node_demo.py` / `run_demo.py --live` / `curl "http://localhost:5000/run-check"` (creating a new `~/farming/results/check_*.json`), OR run:
     ```bash
     /usr/bin/python3 manual_scan.py
     ```
   - The website automatically detects the new result within 3 seconds, shows a live banner with the captured photo, adds it to **Scan History**, and lets you open the full AI report!
