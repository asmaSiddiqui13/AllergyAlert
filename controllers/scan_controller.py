from wsgiref import headers

from flask import Blueprint, request, jsonify
from firebase import db
from datetime import datetime
import requests

from utils.context_allergen_detector import detect_allergens_with_context
from utils.risk_calculator import calculate_risk
from utils.ingredient_extractor import extract_ingredients

scan_bp = Blueprint("scan", __name__)

@scan_bp.route("/barcode/<barcode>", methods=["GET"])
def scan_barcode(barcode):
    try:
        url = f"https://world.openfoodfacts.org/api/v0/product/{barcode}.json"
        print("Calling API:", url)

        headers = {
    "User-Agent": "AllergyAlertApp/1.0 (allergyallert@gmail.com)"
}

        response = requests.get(url, headers=headers, timeout=15)
        print("Status:", response.status_code)

        if response.status_code != 200:
            return jsonify({"success": False, "message": "API error"}), 502

        data = response.json()

        if data.get("status") != 1:
            return jsonify({"success": False, "message": "Product not found"}), 404

        product = data.get("product", {})

        return jsonify({
            "success": True,
            "product_name": product.get("product_name", "Unknown"),
            "ingredients_text": product.get("ingredients_text", "")
        }), 200

    except Exception as e:
        print("FULL ERROR:", e)
        return jsonify({"success": False, "error": str(e)}), 500
@scan_bp.route("/analyze", methods=["POST"])
def analyze_scan():
    data = request.json
    profile_id = data.get("profile_id")

    product_name = data.get("product_name", "Unknown Product")
    ingredients_text = data.get("ingredients_text", "")
    print("RAW INGREDIENT TEXT:", ingredients_text)

    ingredients = extract_ingredients(ingredients_text)
    print("EXTRACTED INGREDIENTS:", ingredients)

    detected_allergens = detect_allergens_with_context(ingredients)
    print("DETECTED ALLERGENS:", detected_allergens)
    # Load user profile
    profile_doc = db.collection("user_profiles").document(profile_id).get()

    if not profile_doc.exists:
        return jsonify({
        "success": False,
        "message": "Profile not found"
    }), 404
    profile_allergens = profile_doc.to_dict().get("allergens", [])


    ingredients = extract_ingredients(ingredients_text)  
    detected_allergens = detect_allergens_with_context(ingredients)
    

    print("PROFILE ALLERGENS:", profile_allergens)
    print("DETECTED ALLERGENS:", detected_allergens)

    # 🔥 FIXED - Pass ingredients
    risk_result = calculate_risk(detected_allergens, profile_allergens, ingredients)

    # Save history
    db.collection("history").add({
    "user_id": profile_id,
    "product_name": product_name,
    "ingredients_text": ingredients_text,
    "detected_allergens": [d["allergen"] for d in detected_allergens],
    "matched_allergens": risk_result["matched_allergens"],
    "risk_level": risk_result["risk_level"],
    "cross_allergens_count": risk_result.get("cross_allergens_detected", 0),
    "scanned_at": datetime.utcnow()
})


    return jsonify({
        "success": True,
        "product_name": product_name,
        "risk_level": risk_result["risk_level"],
        "matched_allergens": risk_result["matched_allergens"],
        "cross_allergens_detected": risk_result.get("cross_allergens_detected", 0),
        "safe_alternatives": risk_result.get("safe_alternatives", {}),
    }), 200
