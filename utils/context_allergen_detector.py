from utils.allergen_kb import load_allergen_kb
from difflib import SequenceMatcher
import re
from utils.normalizer import normalize

ALLERGEN_KB = load_allergen_kb()

FUZZY_THRESHOLD = 0.88  # stricter

CONTEXT_PHRASES = {
    "safe": ["free from", "without", "no "],
    "possible": ["may contain", "traces of", "processed in"],
    "contains": []
}

CONTEXT_PRIORITY = {
    "safe": 3,
    "possible": 2,
    "contains": 1
}

def similarity(a, b):
    return SequenceMatcher(None, a, b).ratio()

def tokenize(text: str):
    return re.split(r"[,\s\-]+", text.lower())

def detect_allergens_with_context(ingredients: list[str]):
    """
    Returns:
    [
      {
        "allergen": "Peanut",
        "context": "contains",
        "confidence": 0.96,
        "source": "hydrolysed groundnut protein"
      }
    ]
    """

    detected_map = {}  # allergen → best detection

    for ingredient in ingredients:
        text = ingredient.lower()
        tokens = tokenize(text)

        for allergen in ALLERGEN_KB:
            allergen_name = normalize(allergen["name"])
            aliases = allergen["aliases"]

            for alias in aliases:
                best_score = 0

                # 🔹 Compare alias against tokens (NOT full string)
                for token in tokens:
                    score = similarity(alias, token)
                    best_score = max(best_score, score)

                if best_score >= FUZZY_THRESHOLD:

                    # 🔹 Context detection (with priority)
                    context = "contains"

                    for ctx, phrases in CONTEXT_PHRASES.items():
                        if any(p in text for p in phrases):
                            if CONTEXT_PRIORITY[ctx] > CONTEXT_PRIORITY[context]:
                                context = ctx

                    existing = detected_map.get(allergen_name)

                    # 🔹 Keep strongest detection only
                    if (
                        not existing
                        or best_score > existing["confidence"]
                        or CONTEXT_PRIORITY[context] > CONTEXT_PRIORITY[existing["context"]]
                    ):
                        detected_map[allergen_name] = {
                            "allergen": allergen_name,
                            "context": context,
                            "confidence": round(best_score * 100),
                            "source": ingredient
                        }

    return list(detected_map.values())