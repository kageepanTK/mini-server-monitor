import api from "./api";

export async function getActiveAlerts() {
  const response = await api.get("/alerts/active");
  return response.data;
}

export async function getAlerts(params = {}) {
  const response = await api.get("/alerts", { params });
  return response.data;
}

export async function getAlertById(alertId) {
  const response = await api.get(`/alerts/${alertId}`);
  return response.data;
}