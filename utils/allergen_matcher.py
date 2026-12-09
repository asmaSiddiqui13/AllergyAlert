
ALLERGEN_KEYWORDS = {
    "Peanut": [
        "peanut", "peanuts", "groundnut",
        "peanut oil", "arachis", "arachis oil"
    ],
    "Tree Nut": [
        "almond", "cashew", "walnut",
        "pistachio", "hazelnut", "pecan"
    ],
    "Milk": [
        "milk", "lactose", "whey", "casein",
        "butter", "cream", "cheese", "ghee"
    ],
    "Egg": [
        "egg", "eggs", "albumin", "ovalbumin"
    ],
    "Soy": [
        "soy", "soya", "soybean", "soy lecithin"
    ],
    "Wheat": [
        "wheat", "gluten", "flour", "atta", "maida"
    ],
    "Sesame": [
        "sesame", "til", "tahini"
    ],
    "Fish": [
        "fish", "anchovy", "salmon", "tuna"
    ],
    "Shellfish": [
        "shrimp", "prawn", "crab", "lobster"
    ],
}
CONTEXT_RULES = {
    "definite": [
        "contains",
        "ingredient",
        "made with",
        "includes"
    ],
    "possible": [
        "may contain",
        "traces of",
        "manufactured in",
        "processed in"
    ],
    "safe": [
        "free from",
        "without",
        "no "
    ]
}


def match_allergens(ingredients: list[str]) -> list[dict]:
    detected = []

    for ingredient in ingredients:
        ingredient_lower = ingredient.lower()

        for allergen, keywords in ALLERGEN_KEYWORDS.items():
            for keyword in keywords:
                if keyword in ingredient_lower:

                    # 🔑 Context rules
                    if "free from" in ingredient_lower or "no " + keyword in ingredient_lower:
                        context = "safe"
                    elif "may contain" in ingredient_lower or "traces of" in ingredient_lower:
                        context = "may_contain"
                    else:
                        context = "contains"

                    detected.append({
                        "allergen": allergen,
                        "context": context
                    })

    return detected

