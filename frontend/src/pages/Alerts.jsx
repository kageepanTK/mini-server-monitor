
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Search,
  RefreshCw,
  X,
  Server,
} from "lucide-react";

import {
  getAlerts,
  getActiveAlerts,
  getAlertById,
} from "../services/alertService";

function SummaryCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-white mt-5">
        {value}
      </h2>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString();
}

function AlertBadge({ value }) {
  const normalized = String(value ?? "").toUpperCase();

  const styles = {
    ACTIVE: "bg-red-500/10 text-red-400",
    RESOLVED: "bg-green-500/10 text-green-400",
    CRITICAL: "bg-red-500/10 text-red-400",
    WARNING: "bg-yellow-500/10 text-yellow-400",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[normalized] || "bg-slate-500/10 text-slate-400"}`}>
      {normalized || "UNKNOWN"}
    </span>
  );
}

function AlertDetails({ alert, onClose }) {
  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#111827] border border-slate-700 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">
            Alert Details
          </h2>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            aria-label="Close alert details"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-5">

          <div>
            <p className="text-xs text-slate-500">Alert ID</p>
            <p className="text-white mt-1">{alert.id}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Server</p>
            <p className="text-white mt-1">{alert.server_id}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Message</p>
            <p className="text-white mt-1">{alert.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500">Metric</p>
              <p className="text-white mt-1">{alert.metric_type}</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Severity</p>
              <div className="mt-1">
                <AlertBadge value={alert.severity} />
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-500">Actual value</p>
              <p className="text-white mt-1">{alert.value}%</p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Threshold</p>
              <p className="text-white mt-1">{alert.threshold}%</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500">Status</p>
            <div className="mt-1">
              <AlertBadge value={alert.status} />
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500">Created</p>
            <p className="text-sm text-white mt-1">
              {formatDate(alert.created_at)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">Resolved</p>
            <p className="text-sm text-white mt-1">
              {formatDate(alert.resolved_at)}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [metricFilter, setMetricFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const PAGE_SIZE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const fetchAlerts = useCallback(async () => {
    try {
      setError("");

      const [allResponse, activeResponse] = await Promise.all([
        getAlerts({ limit: 100 }),
        getActiveAlerts(),
      ]);

      setAlerts(allResponse.data ?? []);
      setActiveAlerts(activeResponse ?? []);

    } catch (err) {
      console.error("Alerts loading error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load alerts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 15000);

    return () => clearInterval(interval);
  }, [fetchAlerts]);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        alert.status === statusFilter;

      const matchesMetric =
        metricFilter === "ALL" ||
        alert.metric_type === metricFilter;

      const matchesSearch =
        (alert.server_id ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesStatus && matchesMetric && matchesSearch;
    });
  }, [alerts, statusFilter, metricFilter, search]);

  // Reset to page 1 when filters or search change
useEffect(() => {
  setCurrentPage(1);
}, [statusFilter, metricFilter, search]);

const totalPages = Math.max(
  1,
  Math.ceil(filteredAlerts.length / PAGE_SIZE)
);

// Keep current page valid when alerts are refreshed
useEffect(() => {
  setCurrentPage((page) => Math.min(page, totalPages));
}, [totalPages]);

const paginatedAlerts = useMemo(() => {
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  return filteredAlerts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
}, [filteredAlerts, currentPage]);

  const resolvedCount = alerts.filter(
    (alert) => alert.status === "RESOLVED"
  ).length;

  const criticalCount = alerts.filter(
    (alert) => alert.severity === "CRITICAL"
  ).length;

  async function openAlert(alertId) {
    try {
      const response = await getAlertById(alertId);
      setSelectedAlert(response);
    } catch (err) {
      console.error("Unable to load alert details:", err);
      setError("Unable to load alert details.");
    }
  }

  if (loading) {
    return (
      <div className="p-5 text-slate-400">
        Loading alerts...
      </div>
    );
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Alerts Management
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Monitor resource alerts and server health events.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchAlerts();
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard
          title="Total Alerts"
          value={alerts.length}
          icon={AlertTriangle}
          color="bg-blue-500/10 text-blue-400"
        />

        <SummaryCard
          title="Active Alerts"
          value={activeAlerts.length}
          icon={Activity}
          color="bg-red-500/10 text-red-400"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={resolvedCount}
          icon={CheckCircle}
          color="bg-green-500/10 text-green-400"
        />

        <SummaryCard
          title="Critical Alerts"
          value={criticalCount}
          icon={AlertTriangle}
          color="bg-orange-500/10 text-orange-400"
        />
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row gap-4">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search server ID..."
              className="w-full bg-[#0b1120] border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="RESOLVED">Resolved</option>
          </select>

          <select
            value={metricFilter}
            onChange={(event) => setMetricFilter(event.target.value)}
            className="bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white"
          >
            <option value="ALL">All Metrics</option>
            <option value="CPU">CPU</option>
            <option value="MEMORY">Memory</option>
            <option value="DISK">Disk</option>
          </select>

        </div>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-5">
          <h2 className="text-lg font-semibold text-white">
            Alert History
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Resource threshold violations and resolutions.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-800/50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Alert</th>
                <th className="px-5 py-4">Server</th>
                <th className="px-5 py-4">Metric</th>
                <th className="px-5 py-4">Value / Threshold</th>
                <th className="px-5 py-4">Severity</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">

              {filteredAlerts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center p-10 text-slate-400">
                    No alerts match your filters.
                  </td>
                </tr>
              ) : (
                paginatedAlerts.map((alert) => (
                  <tr
                    key={alert.id}
                    onClick={() => openAlert(alert.id)}
                    className="hover:bg-slate-800/30 cursor-pointer transition"
                  >
                    <td className="px-5 py-4 text-sm text-white">
                      #{alert.id}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      <div className="flex items-center gap-2">
                        <Server size={15} />
                        {alert.server_id}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {alert.metric_type}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {alert.value}% / {alert.threshold}%
                    </td>

                    <td className="px-5 py-4">
                      <AlertBadge value={alert.severity} />
                    </td>

                    <td className="px-5 py-4">
                      <AlertBadge value={alert.status} />
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <Clock size={14} />
                        {formatDate(alert.created_at)}
                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-t border-slate-800">

          <p className="text-sm text-slate-400">
            Showing{" "}
            {filteredAlerts.length === 0
              ? 0
              : (currentPage - 1) * PAGE_SIZE + 1}
            {" "}to{" "}
            {Math.min(currentPage * PAGE_SIZE, filteredAlerts.length)}
            {" "}of {filteredAlerts.length} alerts
          </p>

          <div className="flex items-center gap-3">

            <button
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={currentPage === 1}
              className="px-4 py-2 rounded-lg text-sm text-white bg-slate-700 hover:bg-slate-600 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>

            <span className="text-sm text-slate-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 rounded-lg text-sm text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>

          </div>
        </div>

      </div>

      {selectedAlert && (
        
        <AlertDetails
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
        />
      )}

    </div>
  );
}
