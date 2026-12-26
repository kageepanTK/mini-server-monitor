
import os
import time
import socket
import psutil
import requests

from pathlib import Path
from dotenv import load_dotenv
from logger import logger

# Load project environment variables
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env")


# Configuration
API_URL = os.getenv("COLLECTOR_API_URL")
SERVER_ID = os.getenv("SERVER_ID")
API_KEY = os.getenv("COLLECTOR_API_KEY")
COLLECTION_INTERVAL = int(
    os.getenv("COLLECTION_INTERVAL_SECONDS", "10")
)

# Automatically identify the computer
HOSTNAME = socket.gethostname()


def collect_metrics():
    """Collect system performance metrics."""

    cpu_usage = psutil.cpu_percent(interval=1)
    memory_usage = psutil.virtual_memory().percent
    disk_usage = psutil.disk_usage("/").percent

    return {
        "server_id": SERVER_ID,
        "hostname": HOSTNAME,
        "cpu_usage": cpu_usage,
        "memory_usage": memory_usage,
        "disk_usage": disk_usage
    }


def send_metrics(metrics, session):
    try:
        headers = {
            "X-API-Key": API_KEY
        }

        response = session.post(
            API_URL,
            json=metrics,
            headers=headers,
            timeout=10
        )

        response.raise_for_status()

        logger.info("Metrics successfully sent!")
        print(response.json())

    except requests.exceptions.RequestException as error:
        logger.error("Failed to send metrics: %s", error)


def main():

    if not API_URL:
        raise ValueError("COLLECTOR_API_URL is missing from .env")

    if not SERVER_ID:
        raise ValueError("SERVER_ID is missing from .env")

    if COLLECTION_INTERVAL <= 0:
        raise ValueError("Collection interval must be greater than zero")

    if not API_KEY:
        raise ValueError("COLLECTOR_API_KEY is missing from .env")

    logger.info("Server Metrics Collector Started")
    print(f"Server ID: {SERVER_ID}")
    print(f"Hostname: {HOSTNAME}")
    print(f"API URL: {API_URL}")
    print(f"Collection interval: {COLLECTION_INTERVAL} seconds")

    with requests.Session() as session:

        try:
            while True:

                metrics = collect_metrics()

                print("\nCollected metrics:")
                print(metrics)

                send_metrics(metrics, session)

                time.sleep(COLLECTION_INTERVAL)

        except KeyboardInterrupt:
            print("\nCollector stopped gracefully.")


if __name__ == "__main__":
    main()
