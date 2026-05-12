import json
import os

class DBManager:
    def __init__(self, db_path=None):
        if db_path is None:
            BASE_DIR = os.path.dirname(os.path.abspath(__file__))
            db_path = os.path.join(BASE_DIR, "..", "database.json")
        self.db_path = os.path.abspath(db_path)
        self.data = {}

    def load(self):
        if os.path.exists(self.db_path):
            with open(self.db_path, "r", encoding="utf-8") as f:
                self.data = json.load(f)
        else:
            print(f"[DBManager] Warning: database not found at {self.db_path}")
        return self.data

    def save(self, data):
        self.data = data
        with open(self.db_path, "w", encoding="utf-8") as f:
            json.dump(self.data, f, ensure_ascii=False, indent=4)

    def query(self, key=None):
        if key:
            return self.data.get(key, None)
        return self.data