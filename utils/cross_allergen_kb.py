import json
import os

PATH = os.path.join(os.path.dirname(__file__), "..", "data", "cross_allergens.json")

def load_cross_allergens():
    with open(PATH, "r", encoding="utf-8") as f:
        return json.load(f)