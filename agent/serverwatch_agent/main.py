
import time
import requests

from agent.serverwatch_agent.config import AgentConfig
from agent.serverwatch_agent.collector import collect_metrics
from agent.serverwatch_agent.sender import send_metrics


def main():

    # Validate configuration
    AgentConfig.validate()

    print("ServerWatch Agent started!")
    print(f"Server ID: {AgentConfig.SERVER_ID}")
    print(f"Collection interval: {AgentConfig.COLLECTION_INTERVAL} seconds")

    with requests.Session() as session:

        try:
            while True:

                # Collect system metrics
                metrics = collect_metrics(AgentConfig.SERVER_ID)

                print("\nCollected metrics:")
                print(metrics)

                # Send metrics to cloud API
                success = send_metrics(metrics, session)

                if success:
                    print("Metrics sent successfully!")
                else:
                    print("Metrics transmission failed.")

                # Wait until next collection
                time.sleep(AgentConfig.COLLECTION_INTERVAL)

        except KeyboardInterrupt:
            print("\nServerWatch Agent stopped.")


if __name__ == "__main__":
    main()
