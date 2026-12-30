
import os
import random

from locust import HttpUser, task, between


API_KEY = os.getenv("COLLECTOR_API_KEY")

if not API_KEY:
    raise RuntimeError("COLLECTOR_API_KEY environment variable is missing")


class MonitoringAgent(HttpUser):
    # Each simulated monitoring agent waits 5–10 seconds between requests.
    wait_time = between(5, 10)

    def on_start(self):
        self.client.headers.update({
            "X-API-Key": API_KEY
        })

        self.server_id = f"load-test-server-{random.randint(1, 1000)}"

    @task
    def send_metrics(self):
        payload = {
            "server_id": self.server_id,
            "hostname": self.server_id,
            "cpu_usage": round(random.uniform(10, 95), 2),
            "memory_usage": round(random.uniform(20, 90), 2),
            "disk_usage": round(random.uniform(20, 85), 2)
        }

        self.client.post(
            "/api/v1/metrics",
            json=payload,
            name="POST /api/v1/metrics"
        )
