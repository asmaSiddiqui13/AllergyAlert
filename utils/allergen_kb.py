import json
import os

KB_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "allergens.json")

def load_allergen_kb():
    with open(KB_PATH, "r", encoding="utf-8") as f:
        return json.load(f)
