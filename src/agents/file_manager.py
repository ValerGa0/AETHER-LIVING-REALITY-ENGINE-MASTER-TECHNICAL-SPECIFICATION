import os
import shutil
from datetime import datetime

class FileManager:
    def __init__(self, backup_dir="E:\\AETHER\\backups"):
        self.backup_dir = backup_dir
        os.makedirs(self.backup_dir, exist_ok=True)

    def backup_file(self, filepath):
        if os.path.exists(filepath):
            filename = os.path.basename(filepath)
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup_path = os.path.join(self.backup_dir, f"{filename}_{timestamp}.bak")
            shutil.copy2(filepath, backup_path)
            return backup_path
        return None

    def safe_write(self, filepath, content):
        self.backup_file(filepath)
        os.makedirs(os.path.dirname(os.path.abspath(filepath)), exist_ok=True)
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        return True

    def read_file(self, filepath):
        if os.path.exists(filepath):
            with open(filepath, "r", encoding="utf-8") as f:
                return f.read()
        return None

