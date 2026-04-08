from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from detection import analyze_prompt

FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

app = Flask(__name__)
CORS(app, resources={r"/analyze": {"origins": "*"}})


@app.after_request
def disable_cache(response):
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.post("/analyze")
def analyze():
    data = request.get_json(silent=True) or {}
    prompt = data.get("prompt", "")
    result = analyze_prompt(prompt)
    return jsonify(result)


@app.get("/")
def serve_index():
    if FRONTEND_DIST.exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"message": "Frontend build not found. Run npm run build inside frontend/."}), 404


@app.get("/<path:path>")
def serve_frontend(path: str):
    if FRONTEND_DIST.exists() and (FRONTEND_DIST / path).exists():
        return send_from_directory(FRONTEND_DIST, path)
    if path.startswith("@vite") or "." in Path(path).name:
        return jsonify({"message": "Asset not found"}), 404
    if FRONTEND_DIST.exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"message": "Frontend build not found. Run npm run build inside frontend/."}), 404


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
