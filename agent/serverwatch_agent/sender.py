
import requests
from agent.serverwatch_agent.config import AgentConfig


def send_metrics(metrics: dict, session: requests.Session) -> bool:
    """
    Send collected metrics to the ServerWatch API.
    """

    headers = {
        "X-API-Key": AgentConfig.API_KEY
    }

    try:
        response = session.post(
            AgentConfig.API_URL,
            json=metrics,
            headers=headers,
            timeout=10
        )

        response.raise_for_status()
        return True

    except requests.exceptions.RequestException as error:
        print(f"Failed to send metrics: {error}")
        return False
