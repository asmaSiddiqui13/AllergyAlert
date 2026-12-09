import requests

LIBRE_TRANSLATE_URL = "https://libretranslate.de/translate"

SUPPORTED_LANGS = ["hi", "mr", "gu", "kn", "ta", "en"] 

def translate_to_english(text: str) -> str:
    if not text or text.strip() == "":
        return text

    try:
        payload = {
            "q": text,
            "source": "auto",
            "target": "en",
            "format": "text"
        }

        headers = {
            "Content-Type": "application/json"
        }

        response = requests.post(
            LIBRE_TRANSLATE_URL,
            json=payload,
            headers=headers,
            timeout=10
        )

        if response.status_code != 200:
            print("⚠ LibreTranslate failed:", response.text)
            return text

        data = response.json()
        return data.get("translatedText", text)

    except Exception as e:
        print("⚠ Translation error:", str(e))
        return text