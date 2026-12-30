import api from "./api";

export async function getLatestMetrics() {
  const response = await api.get("/metrics/latest-by-server");
  return response.data;
}

export async function getMetricHistory(params = {}) {
  const response = await api.get("/metrics", { params });
  return response.data;
}

export async function getAggregatedMetricHistory(hours, serverId = null) {
  const response = await api.get("/metrics/history", {
    params: {
      hours,
      ...(serverId ? { server_id: serverId } : {}),
    },
  });

  return response.data;
}