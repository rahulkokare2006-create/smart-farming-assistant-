"""
Run a manual Pi Camera scan (or stored image scan) directly from your Raspberry Pi 4 terminal,
and automatically reflect the result + photo on the Website!

Usage on Raspberry Pi 4:
  /usr/bin/python3 manual_scan.py
  /usr/bin/python3 manual_scan.py --image ~/farming/test_images/early_blight/photo.jpg
"""

import argparse
import base64
import json
import urllib.request

from rpi_server import analyze_jpeg_bytes, capture_jpeg_bytes_from_pi_camera


def main():
    parser = argparse.ArgumentParser(description="Manual Raspberry Pi 4 Scan -> Sync to Website")
    parser.add_argument("--image", type=str, default="", help="Optional path to an existing leaf photo")
    parser.add_argument("--crop", type=str, default="tomato", help="Crop type (tomato, potato, grape, apple, maize)")
    parser.add_argument("--server", type=str, default="http://127.0.0.1:8000", help="Running rpi_server.py URL")
    args = parser.parse_args()

    if args.image:
        with open(args.image, "rb") as f:
            jpeg_bytes = f.read()
        print(f"[MANUAL] Loaded photo: {args.image}")
    else:
        print("[MANUAL] Capturing live photo from Pi Camera...")
        jpeg_bytes = capture_jpeg_bytes_from_pi_camera()
        if not jpeg_bytes:
            print("[ERROR] Could not capture photo from Pi Camera.")
            return

    result = analyze_jpeg_bytes(jpeg_bytes, args.crop)
    print("--------------------------------------------------")
    print(f" Crop         : {args.crop}")
    print(f" Leaf Check   : {'PASS' if result.get('leafDetected', True) else 'NO LEAF'}")
    print(f" Diagnosis    : {result['diseaseName']}")
    print(f" Confidence   : {result['confidence']}%")
    print(f" Severity     : {result['severity']}")
    print("--------------------------------------------------")

    payload = dict(result)
    payload["cropType"] = args.crop
    payload["source"] = "manual-rpi"
    payload["imageBase64"] = base64.b64encode(jpeg_bytes).decode("ascii")

    req = urllib.request.Request(
        f"{args.server}/api/scan/push",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            print(f"[SYNC] Pushed to Website via rpi_server.py -> {resp.read().decode('utf-8')}")
    except Exception as e:
        print(f"[WARN] Could not push to rpi_server.py ({e}). Make sure rpi_server.py is running.")


if __name__ == "__main__":
    main()
