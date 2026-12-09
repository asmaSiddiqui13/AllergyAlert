from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime
from firebase_admin import messaging

sos_bp = Blueprint("sos", __name__)

@sos_bp.route("/send", methods=["POST"])
def send_sos():
    try:
        data = request.get_json()
        user_id = data.get("user_id")
        lat = data.get("latitude")
        lng = data.get("longitude")

        if not user_id or lat is None or lng is None:
            return jsonify({"message": "Missing required fields"}), 400

        user_doc = db.collection("users").document(user_id).get()
        if not user_doc.exists:
            return jsonify({"message": "User not found"}), 404

        user_data = user_doc.to_dict()
        sender_name = user_data.get("name", "Unknown User")

        profiles = db.collection("user_profiles") \
            .where("userId", "==", user_id) \
            .stream()

        primary_profile = None
        for p in profiles:
            d = p.to_dict()
            if d.get("isPrimary") is True:
                primary_profile = d
                break

        allergens = []
        if primary_profile:
            for a in primary_profile.get("allergens", []):
                if a.get("name"):
                    allergens.append(a["name"])

        allergen_text = ", ".join(allergens) if allergens else "Not specified"
        emergency_contacts = user_data.get("emergency_contacts", [])
        if not emergency_contacts:
            return jsonify({"message": "No emergency contacts found"}), 400

        sent_count = 0
        map_url = f"https://www.google.com/maps?q={lat},{lng}"

        for contact in emergency_contacts:
            receiver_id = contact.get("user_id")
            if not receiver_id:
                print("Skipping contact without user_id:", contact)
                continue

            receiver_doc = db.collection("users").document(receiver_id).get()
            if not receiver_doc.exists:
                continue

            receiver_data = receiver_doc.to_dict()
            token = receiver_data.get("fcm_token")
            if not token:
                print("Skipping contact without FCM token:", receiver_id)
                continue

            message = messaging.Message(
                notification=messaging.Notification(
                    title="🚨 EMERGENCY SOS",
                    body=f"Allergens: {allergen_text}\n📍 Tap to view location"
                ),
                data={
                    "type": "SOS",
                    "lat": str(lat),
                    "lng": str(lng),
                    "map_url": map_url,
                },
                token=token,
            )

            messaging.send(message)
            sent_count += 1

            db.collection("sos_logs").add({
                "type": "received",
                "sender_id": user_id,
                "sender_name": sender_name,
                "receiver_id": receiver_id,
                "location": {"lat": lat, "lng": lng},
                "allergens": allergens,
                "timestamp": datetime.utcnow()
            })

        db.collection("sos_logs").add({
            "type": "sent",
            "sender_id": user_id,
            "sender_name": sender_name,
            "contacts_notified": sent_count,
            "location": {"lat": lat, "lng": lng},
            "allergens": allergens,
            "timestamp": datetime.utcnow()
        })

        return jsonify({
            "success": True,
            "contacts_notified": sent_count
        }), 200

    except Exception as e:
        print("SOS ERROR:", e)
        return jsonify({"error": "SOS failed"}), 500


@sos_bp.route("/history/<user_id>", methods=["GET"])
def get_sos_history(user_id):
    sent = db.collection("sos_logs").where("sender_id", "==", user_id).stream()
    received = db.collection("sos_logs").where("receiver_id", "==", user_id).stream()

    logs = []

    for d in sent:
        data = d.to_dict()
        data["timestamp"] = data["timestamp"].isoformat()
        logs.append(data)

    for d in received:
        data = d.to_dict()
        data["timestamp"] = data["timestamp"].isoformat()
        logs.append(data)

    logs.sort(key=lambda x: x["timestamp"], reverse=True)
    return jsonify(logs)