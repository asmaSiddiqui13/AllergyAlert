import os
import firebase_admin
from firebase_admin import credentials, firestore , auth

# Get absolute path of this file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Build absolute path to firebase_key.json
FIREBASE_KEY_PATH = os.path.join(BASE_DIR, "firebase_key.json")

cred = credentials.Certificate(FIREBASE_KEY_PATH)
firebase_admin.initialize_app(cred)

db = firestore.client()



