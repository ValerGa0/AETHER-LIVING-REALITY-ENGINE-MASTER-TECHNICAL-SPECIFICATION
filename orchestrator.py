import requests
from config import OLLAMA_URL, MODEL_NAME

class AetherOrchestrator:
    def __init__(self, memory):
        self.memory = memory

    def run_task(self, task_description):
        self.memory.add_memory('user', task_description)
        try:
            response = requests.post(f'{OLLAMA_URL}/api/generate', json={
                'model': MODEL_NAME,
                'prompt': task_description,
                'stream': False
            }, timeout=30)
            if response.status_code == 200:
                result = response.json().get('response', 'No response from model.')
            else:
                result = f'Error: Ollama returned status {response.status_code}'
        except Exception as e:
            result = f'Error: Could not connect to Ollama: {str(e)}'
        
        self.memory.add_memory('assistant', result)
        return result