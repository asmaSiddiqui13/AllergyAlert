from utils.cross_allergen_kb import load_cross_allergens
from utils.normalizer import normalize_allergen

CROSS_ALLERGENS = load_cross_allergens()

def detect_cross_allergens(detected_allergens, ingredients):
    results = []
    ingredient_text = " ".join(ingredients).lower()

    for detected in detected_allergens:
        base = normalize_allergen(detected["allergen"])

        if base not in CROSS_ALLERGENS:
            continue

        for related in CROSS_ALLERGENS[base]["related"]:
            if related.lower() in ingredient_text:
                results.append({
                    "base_allergen": base,
                    "cross_allergen": related,
                    "reason": CROSS_ALLERGENS[base]["reason"],
                    "source": related
                })

    return results,[]