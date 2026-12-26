import json
import os
from datetime import datetime

class ContextManager:
    def __init__(self, storage_path="E:\\AETHER\\state\\agent_context.json"):
        self.storage_path = storage_path
        os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
        self.context = self.load_context()

    def load_context(self):
        if os.path.exists(self.storage_path):
            try:
                with open(self.storage_path, "r", encoding="utf-8") as f:
                    return json.load(f)
            except Exception:
                return {}
        return {"history": [], "tasks": [], "last_updated": str(datetime.now())}

    def save_context(self):
        self.context["last_updated"] = str(datetime.now())
        with open(self.storage_path, "w", encoding="utf-8") as f:
            json.dump(self.context, f, ensure_ascii=False, indent=4)

    def add_message(self, role, content):
        self.context["history"].append({"role": role, "content": content, "timestamp": str(datetime.now())})
        self.save_context()

    def get_recent_history(self, limit=10):
        return self.context["history"][-limit:]

