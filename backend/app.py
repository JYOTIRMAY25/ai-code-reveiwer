from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
from analyzer import analyze_local

APP = Flask(__name__, static_folder="..")
CORS(APP)


@APP.route("/api/analyze", methods=["POST"])
def api_analyze():
    payload = request.get_json(force=True)
    code = payload.get("code", "")
    language = payload.get("language", "javascript")
    try:
        result = analyze_local(code, language)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@APP.route('/', defaults={'path': 'index.html'})
@APP.route('/<path:path>')
def static_proxy(path):
    # Serve files from project root (parent of backend)
    base = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
    target = os.path.join(base, path)
    if os.path.isdir(target):
        return send_from_directory(base, 'index.html')
    if not os.path.exists(target):
        return send_from_directory(base, 'index.html')
    return send_from_directory(base, path)


def run():
    APP.run(host='0.0.0.0', port=8000, debug=True)


if __name__ == '__main__':
    run()
