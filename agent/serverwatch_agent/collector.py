
import socket
import psutil


HOSTNAME = socket.gethostname()


def collect_metrics(server_id: str) -> dict:
    """
    Collect system performance metrics.
    """

    cpu_usage = psutil.cpu_percent(interval=1)
    memory_usage = psutil.virtual_memory().percent
    disk_usage = psutil.disk_usage("/").percent

    metrics = {
        "server_id": server_id,
        "hostname": HOSTNAME,
        "cpu_usage": cpu_usage,
        "memory_usage": memory_usage,
        "disk_usage": disk_usage
    }

    return metrics
