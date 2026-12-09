from utils.normalizer import normalize_allergen
from utils.cross_allergen_engine import detect_cross_allergens
from utils.safe_alternatives import get_safe_alternatives

def calculate_risk(detected_allergens: list[dict], profile_allergens: list[dict], ingredients: list[str]):
    matched = []
    highest_severity = None
    
    severity_rank = {"Mild": 1, "Moderate": 2, "Severe": 3}
    
    # Get cross-allergens
    cross_allergens, _ = detect_cross_allergens(detected_allergens, ingredients)  # Fix return unpack
    all_allergens = detected_allergens + cross_allergens
    
    user_allergen_map = {
        normalize_allergen(p["name"]): p["severity"]
        for p in profile_allergens
    }
    
    safe_alternatives = get_safe_alternatives(matched)

    # CHECK ALL ALLERGENS (direct + cross)
    for allergen_data in all_allergens:
        if 'cross_allergen' in allergen_data:  # Cross-allergen format
            allergen = normalize_allergen(allergen_data["base_allergen"])
            context = "contains"  # Cross-allergens are definite
            confidence = 90
            source = allergen_data["source"]
        else:  # Direct allergen format
            allergen = normalize_allergen(allergen_data["allergen"])
            context = allergen_data["context"]
            confidence = allergen_data["confidence"]
            source = allergen_data["source"]
        
        # Risk gates (same logic)
        if allergen not in user_allergen_map:
            continue
        if context == "safe":
            continue
        severity = user_allergen_map[allergen]
        if context == "possible" and severity == "Severe":
            continue
        
        matched.append({
            "name": allergen_data.get("cross_allergen", allergen),
            "severity": severity,
            "context": context,
            "confidence": confidence,
            "source": source,
            "type": "cross" if 'cross_allergen' in allergen_data else "direct"
        })
        
        # Update highest severity
        if highest_severity is None or severity_rank[severity] > severity_rank[highest_severity]:
            highest_severity = severity
    safe_alternatives = get_safe_alternatives(matched)
    
    # Risk level logic (unchanged)
    if highest_severity == "Severe":
        risk_level = "DANGER"
    elif highest_severity == "Moderate":
        risk_level = "WARNING"
    elif highest_severity == "Mild":
        risk_level = "CAUTION"
    else:
        risk_level = "SAFE"
    
    return {
        "risk_level": risk_level,
        "matched_allergens": matched,
        "cross_allergens_detected": len(cross_allergens),
        "safe_alternatives": safe_alternatives
    }