class TaskPlanner:
    def __init__(self, steps=None):
        self.steps = steps or []
        self.current_step = 0

    def set_steps(self, steps):
        self.steps = steps
        self.current_step = 0

    def next_step(self):
        if self.current_step < len(self.steps):
            step = self.steps[self.current_step]
            self.current_step += 1
            return step
        return None

    def get_status(self):
        return {
            "total_steps": len(self.steps),
            "current_step": self.current_step,
            "steps": self.steps
        }

