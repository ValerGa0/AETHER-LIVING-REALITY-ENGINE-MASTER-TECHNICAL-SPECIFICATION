import subprocess

class CommandRunner:
    def __init__(self, cwd="E:\\AETHER"):
        self.cwd = cwd

    def run(self, command, timeout=60):
        try:
            result = subprocess.run(
                ["powershell", "-Command", command],
                cwd=self.cwd,
                capture_output=True,
                text=True,
                timeout=timeout
            )
            return {
                "exit_code": result.returncode,
                "output": result.stdout,
                "errors": result.stderr
            }
        except subprocess.TimeoutExpired:
            return {"exit_code": -1, "output": "", "errors": "Command timed out."}
        except Exception as e:
            return {"exit_code": -1, "output": "", "errors": str(e)}

