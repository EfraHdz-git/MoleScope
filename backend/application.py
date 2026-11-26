"""MoleScope AR backend: plain-language molecule explanations from Claude on Amazon Bedrock.

Credentials come from the AWS default chain (the EC2 instance role in production), so no API key is stored.
"""
import logging
import os
import re
import time
from collections import defaultdict, deque

import anthropic
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.middleware.proxy_fix import ProxyFix

load_dotenv()

MODEL = os.environ.get("MOLESCOPE_MODEL", "us.anthropic.claude-haiku-4-5-20251001-v1:0")
REGION = os.environ.get("MOLESCOPE_AWS_REGION", "us-east-1")
RATE_LIMIT = int(os.environ.get("MOLESCOPE_RATE_LIMIT", "40"))  # model calls per IP per hour

application = Flask(__name__)
application.wsgi_app = ProxyFix(application.wsgi_app, x_for=1, x_proto=1)
CORS(application)

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("molescope")
client = anthropic.AnthropicBedrock(aws_region=REGION)

SYSTEM = (
    "You are a chemistry educator. Explain molecules in plain language for someone without a chemistry background. "
    "Write two short paragraphs, under 150 words in total, covering its structure, what it does in biology, medicine "
    "or industry, and one interesting fact. Plain prose only: no markdown, headings, lists or emojis."
)

_calls = defaultdict(deque)


def rate_limited():
    """Simple per-IP sliding window; approximate because each gunicorn worker keeps its own counts."""
    now, window = time.time(), _calls[request.remote_addr]
    while window and now - window[0] > 3600:
        window.popleft()
    if len(window) >= RATE_LIMIT:
        return True
    window.append(now)
    return False


@application.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "healthy", "service": "MoleScopeAR Backend"}), 200


@application.route("/api/explain-molecule", methods=["POST"])
def explain_molecule():
    name = re.sub(r"[^\w\s,()\-+'\[\]]", "", str((request.get_json(silent=True) or {}).get("moleculeName", ""))).strip()[:120]
    if not name:
        return jsonify({"error": "moleculeName is required"}), 400
    if rate_limited():
        return jsonify({"error": "Too many requests. Try again later."}), 429

    response = client.messages.create(
        model=MODEL,
        max_tokens=400,
        system=SYSTEM,
        messages=[{"role": "user", "content": f"Explain this molecule: {name}"}],
    )
    log.info("explain %r: %s in / %s out tokens", name, response.usage.input_tokens, response.usage.output_tokens)
    return jsonify({"explanation": response.content[0].text.strip(), "source": "bedrock"})


@application.errorhandler(anthropic.APIError)
def model_error(error):
    log.error("Bedrock error: %s", error)
    return jsonify({"error": "The explanation service is unavailable right now. Try again shortly."}), 502


@application.errorhandler(404)
def not_found(_error):
    return jsonify({"error": "Endpoint not found"}), 404


if __name__ == "__main__":
    application.run(debug=False, host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
