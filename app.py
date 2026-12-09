from flask import Flask, jsonify
from firebase import db
from dotenv import load_dotenv
from flask_cors import CORS
import os
# Import blueprints (IMPORTANT)
from controllers.user_controller import user_bp
from controllers.history_controller import history_bp
from controllers.scan_controller import scan_bp
from controllers.sos_controller import sos_bp
from controllers.profile_controller import profile_bp
from controllers.auth_controller import auth_bp

load_dotenv()  # this loads variables from .env

FAST2SMS_API_KEY = os.getenv("FAST2SMS_API_KEY")
print("Loaded Fast2SMS Key:", FAST2SMS_API_KEY)  # just to verify
def create_app():
    app = Flask(__name__)
    CORS(app)
    
    # Register blueprints
    app.register_blueprint(user_bp, url_prefix="/user")
    app.register_blueprint(history_bp, url_prefix="/history")
    app.register_blueprint(scan_bp, url_prefix="/scan")
    app.register_blueprint(sos_bp, url_prefix="/sos")
    app.register_blueprint(profile_bp, url_prefix="/profile")
    app.register_blueprint(auth_bp, url_prefix="/auth")         

    @app.route("/", methods=["GET"])
    def home():
        return jsonify({
            "status": "Backend running",
            "message": "AllergyAlert API is live"
        })

    @app.route("/test-firestore", methods=["GET"])
    def test_firestore():
        try:
            db.collection("test").add({"status": "connected"})
            return jsonify({"success": True, "message": "Firestore connected"})
        except Exception as e:
            return jsonify({"success": False, "error": str(e)})

    return app


# 🚀 THIS STARTS THE SERVER
if __name__ == "__main__":
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
    