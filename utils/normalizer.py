import re

def normalize(text: str) -> str:
    """Generic text normalization"""
    if not text:
        return ""
    text = text.lower().strip()
    text = re.sub(r"[^a-z\s]", "", text)
    return text

def normalize_allergen(name: str) -> str:
    """Allergen-specific normalization"""
    name = normalize(name)
    if name.endswith("s"):
        name = name[:-1]
    return name
