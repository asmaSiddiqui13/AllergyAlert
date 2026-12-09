import json
import os
from utils.normalizer import normalize_allergen

# Load JSON file
PATH = os.path.join(os.path.dirname(__file__), "..", "data", "safe_alternatives.json")

def load_safe_alternatives():
    """Load safe alternatives from JSON file"""
    try:
        with open(PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Warning: {PATH} not found. Create data/safe_alternatives.json")
        return {}

SAFE_ALTERNATIVES = load_safe_alternatives()

def get_safe_alternatives(matched_allergens):
    """
    Returns safe alternatives for detected allergens
    Args: matched_allergens = [{"name": "soy", ...}]
    Returns: {"soy": ["coconut aminos", "sunflower oil"]}
    """
    suggestions = {}
    
    for allergen in matched_allergens:
        normalized = normalize_allergen(allergen["name"]).lower()
        if normalized in SAFE_ALTERNATIVES:
            suggestions[normalized] = SAFE_ALTERNATIVES[normalized]["replacements"]
    
    return suggestions