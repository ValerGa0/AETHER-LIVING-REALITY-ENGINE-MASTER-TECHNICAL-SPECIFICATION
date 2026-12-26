try:
    from .context_manager import ContextManager
    from .file_manager import FileManager
    from .command_runner import CommandRunner
    from .task_planner import TaskPlanner
except ImportError:
    from context_manager import ContextManager
    from file_manager import FileManager
    from command_runner import CommandRunner
    from task_planner import TaskPlanner

class AetherAgent:
    def __init__(self):
        self.context = ContextManager()
        self.files = FileManager()
        self.runner = CommandRunner()
        self.planner = TaskPlanner()

    def process_request(self, prompt):
        self.context.add_message("user", prompt)
        response = f"AETHER Agent received: {prompt}. Executing core capabilities..."
        self.context.add_message("assistant", response)
        return response

if __name__ == "__main__":
    agent = AetherAgent()
    print("AETHER Native Agent initialized successfully.")

