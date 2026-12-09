from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime

user_bp = Blueprint("user_bp", __name__)
def find_user_by_phone(phone):
    users = db.collection("users").where("phone", "==", phone).stream()
    for user in users:
        return user.id
    return None

@user_bp.route("/create", methods=["POST"])
def create_user():
    try:
        data = request.json

        user_data = {
            "name": data.get("name"),
            "email": data.get("email"),
            "gender": data.get("gender"),
            "dob": data.get("dob"),
            "phone": data.get("phone"),
            "createdAt": datetime.utcnow()
        }

        doc_ref = db.collection("users").add(user_data)

        return jsonify({
            "success": True,
            "message": "User created successfully",
            "user_id": doc_ref[1].id
        }), 201

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@user_bp.route("/<user_id>", methods=["GET"])
def get_user(user_id):
    try:
        doc = db.collection("users").document(user_id).get()

        if not doc.exists:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        return jsonify({
            "success": True,
            "user": doc.to_dict()
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
    
@user_bp.route("/update/<user_id>", methods=["PUT"])
def update_user(user_id):
    try:
        data = request.json

        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided"
            }), 400

        user_ref = db.collection("users").document(user_id)
        user_doc = user_ref.get()

        if not user_doc.exists:
            return jsonify({
                "success": False,
                "message": "User not found"
            }), 404

        contacts = []

        for c in data.get("emergency_contacts", []):
            phone = c.get("phone")

            mapped_user_id = find_user_by_phone(phone) if phone else None

            contacts.append({
                "name": c.get("name"),
                "relation": c.get("relation"),
                "phone": phone,
                "user_id": mapped_user_id  
            })

        user_ref.update({
            "emergency_contacts": contacts,
            "updatedAt": datetime.utcnow()
        })

        return jsonify({
            "success": True,
            "message": "Emergency contacts updated successfully",
            "total_contacts": len(contacts)
        }), 200

    except Exception as e:
        print("UPDATE USER ERROR:", e)
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@user_bp.route("/save-fcm-token", methods=["POST"])
def save_fcm_token():
    data = request.json
    print("FCM TOKEN REQUEST DATA:", data)

    if not data:
        return jsonify({"error": "No data"}), 400

    user_id = data.get("user_id")
    token = data.get("fcm_token")

    if not user_id:
        return jsonify({"error": "user_id missing"}), 400

    if not token:
        return jsonify({"error": "fcm_token missing"}), 400

    user_ref = db.collection("users").document(user_id)
    if not user_ref.get().exists:
        return jsonify({"error": "User not found"}), 404

    user_ref.update({"fcm_token": token})

    return jsonify({"success": True}), 200

