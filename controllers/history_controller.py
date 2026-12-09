from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

history_bp = Blueprint("history", __name__)

# Add scan history
@history_bp.route("/add", methods=["POST"])
def add_history():
    data = request.json

    history_data = {
        "user_id": data["user_id"],
        "product_name": data["product_name"],
        "result": data["result"],
        "scanned_at": datetime.utcnow()
    }

    db.collection("history").add(history_data)

    return jsonify({
        "success": True,
        "message": "History added"
    })


# Get history by user
@history_bp.route("/<user_id>", methods=["GET"])
def get_history(user_id):
    docs = (
    db.collection("history")
    .where("user_id", "==", user_id)
    .order_by("scanned_at", direction="DESCENDING")
    .stream()
)

    history = []
    for doc in docs:
        history.append(doc.to_dict())

    return jsonify(history)