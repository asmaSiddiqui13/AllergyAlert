import re

STOPWORDS = {
    "and", "or", "with", "contains", "less than",
    "may contain", "of", "in", "for"
}

def extract_ingredients(ingredients_text: str) -> list[str]:
    if not ingredients_text:
        return []

    text = ingredients_text.lower()
    # Replace brackets with commas
    text = re.sub(r"[\(\)\[\]]", ",", text)
    # Remove percentages & numbers
    text = re.sub(r"\d+%?", "", text)
    # Split aggressively
    tokens = re.split(r",|;|:", text)

    cleaned = []
    for token in tokens:
        token = token.strip()
        token = re.sub(
            r"\b(" + "|".join(STOPWORDS) + r")\b",
            "",
            token
        )
        token = re.sub(r"\s+", " ", token).strip()
        if len(token) >= 3:
            cleaned.append(token)

    return cleaned