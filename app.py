from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient
from config import Config

app = Flask(__name__)
app.config.from_object(Config)

# CORS - Allow frontend origins with regex for Vercel deployments
import re

# Define allowed origin patterns
allowed_origin_patterns = [
    r"^https?://localhost(:\d+)?$",
    r"^https?://127\.0\.0\.1(:\d+)?$",
    r"^https://pulse-backend-nds3\.onrender\.com$",
    r"^https://.*\.vercel\.app$",  # All Vercel deployments
]

# Simple CORS configuration
CORS(app,
     origins=r"^https://.*\.vercel\.app$|^https?://localhost(:\d+)?$|^https?://127\.0\.0\.1(:\d+)?$|^https://pulse-backend-nds3\.onrender\.com$",
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
     allow_headers=["Content-Type", "Authorization"],
     supports_credentials=True)

# JWT
jwt = JWTManager(app)

# MongoDB
client = MongoClient(Config.MONGODB_URI)
db = client.pulsemon

# Register blueprints
from routes.auth import auth_bp
from routes.pulse import pulse_bp

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(pulse_bp, url_prefix="/api/pulse")

@app.route("/api/health")
def health():
    return {"status": "ok", "message": "PulseMon API is running"}

if __name__ == "__main__":
    app.run(debug=True, port=5000)
