
import os
from pathlib import Path
from dotenv import load_dotenv


# Use the installed agent configuration when provided.
# Otherwise, use the development project's .env file.
PROJECT_ROOT = Path(__file__).resolve().parents[2]

ENV_FILE = os.getenv("SERVERWATCH_ENV_FILE")

if ENV_FILE:
    load_dotenv(ENV_FILE)
else:
    load_dotenv(PROJECT_ROOT / ".env")


class AgentConfig:

    API_URL = os.getenv("COLLECTOR_API_URL")
    SERVER_ID = os.getenv("SERVER_ID")
    API_KEY = os.getenv("COLLECTOR_API_KEY")

    COLLECTION_INTERVAL = int(
        os.getenv("COLLECTION_INTERVAL_SECONDS", "10")
    )

    @classmethod
    def validate(cls):

        if not cls.API_URL:
            raise ValueError("COLLECTOR_API_URL is missing")

        if not cls.SERVER_ID:
            raise ValueError("SERVER_ID is missing")

        if not cls.API_KEY:
            raise ValueError("COLLECTOR_API_KEY is missing")

        if cls.COLLECTION_INTERVAL <= 0:
            raise ValueError(
                "Collection interval must be greater than zero"
            )
