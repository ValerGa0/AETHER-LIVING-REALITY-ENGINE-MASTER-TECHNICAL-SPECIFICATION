from memory import AetherMemory
from orchestrator import AetherOrchestrator

def main():
    memory = AetherMemory()
    orchestrator = AetherOrchestrator(memory)
    print('AETHER Core initialized.')

if __name__ == '__main__':
    main()