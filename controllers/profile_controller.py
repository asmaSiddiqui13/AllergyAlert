from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime
from utils.normalizer import normalize


profile_bp = Blueprint("profile", __name__)




@profile_bp.route("/list/<userId>", methods=["GET"])
def list_profiles(userId):
    try:
        profiles = []

        docs = db.collection("user_profiles").where("userId", "==", userId).stream()
        for doc in docs:
            data = doc.to_dict()
            profiles.append({
                "id": doc.id,
                "name": data.get("name", "Unnamed Profile"),
                "allergens": data.get("allergens", [])
            })

        return jsonify({
            "success": True,
            "profiles": profiles
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@profile_bp.route("/save-multiple/<userId>", methods=["POST"])
def save_multiple_profile(userId):
    """Save new multiple profile"""
    try:
        data = request.json
        normalized_allergens = []

        for a in data.get("allergens", []):
            severity = a.get("severity")

            normalized_allergens.append({
                "name": normalize(a.get("name", "")),
                "severity": severity if severity else None,
                "source": a.get("source", "primary")
            })

        profile_data = {
            "userId": userId,
            "name": data.get("name"),
            "allergens": normalized_allergens,
            "isPrimary": data.get("isPrimary", False),
            "createdAt": datetime.utcnow(),
            "updatedAt":datetime.utcnow(),
        }


        doc_ref = db.collection("user_profiles").add(profile_data)
        
        return jsonify({
            "success": True,
            "profileId": doc_ref[1].id,
            "message": "Profile saved successfully"
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@profile_bp.route("/update-multiple/<profileId>/<userId>", methods=["PUT"])
def update_multiple_profile(profileId, userId):
    """Update existing multiple profile"""
    try:
        data = request.json
        normalized_allergens = []

        for a in data.get("allergens", []):
            severity = a.get("severity")
            normalized_allergens.append({
                "name": normalize(a.get("name", "")),
                "severity": severity if severity else None,
                "source": a.get("source", "primary")
            })

        # 🔐 Fetch profile
        doc_ref = db.collection("user_profiles").document(profileId)
        doc = doc_ref.get()

        # 🔐 Ownership check
        if not doc.exists or doc.to_dict().get("userId") != userId:
            return jsonify({
                "success": False,
                "message": "Unauthorized or profile not found"
            }), 403

        # ✅ Update profile
        doc_ref.update({
            "name": data.get("name"),
            "allergens": normalized_allergens,
            "updatedAt": datetime.utcnow()
        })

        return jsonify({
            "success": True,
            "message": "Profile updated successfully"
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@profile_bp.route("/cross-allergens/<allergen>", methods=["GET"])
def get_cross_allergens(allergen):
    from utils.cross_allergen_kb import load_cross_allergens
    from utils.normalizer import normalize_allergen

    cross_kb = load_cross_allergens()
    key = normalize_allergen(allergen)

    if key not in cross_kb:
        return jsonify({"related": []})

    return jsonify({
        "related": cross_kb[key]["related"],
        "reason": cross_kb[key]["reason"]
    })
@profile_bp.route("/delete/<profileId>/<userId>", methods=["DELETE"])
def delete_profile(profileId, userId):
    try:
        doc_ref = db.collection("user_profiles").document(profileId)
        doc = doc_ref.get()

        # 🔐 Ownership check
        if not doc.exists or doc.to_dict().get("userId") != userId:
            return jsonify({
                "success": False,
                "message": "Unauthorized or profile not found"
            }), 403

        # 🗑️ Delete profile
        doc_ref.delete()

        return jsonify({
            "success": True,
            "message": "Profile deleted successfully"
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500