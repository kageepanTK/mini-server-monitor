
import { useCallback, useEffect, useState } from "react";
import {
  Server,
  Cpu,
  MemoryStick,
  AlertTriangle,
} from "lucide-react";

import {
  getLatestMetrics,
  getAggregatedMetricHistory,
} from "../services/metricService";

import {
  getActiveAlerts,
  getAlerts,
} from "../services/alertService";

import MetricCard from "../components/dashboard/MetricCard";
import ServerTable from "../components/servers/ServerTable";
import UsageChart from "../components/dashboard/UsageChart";
import AlertsPanel from "../components/alerts/AlertsPanel";

const TIME_RANGES = [
  { label: "1H", hours: 1 },
  { label: "6H", hours: 6 },
  { label: "24H", hours: 24 },
  { label: "7D", hours: 168 },
  { label: "30D", hours: 720 },
];

function average(records, field) {
  if (!records.length) return 0;

  return (
    records.reduce(
      (total, item) => total + Number(item[field] ?? 0),
      0
    ) / records.length
  );
}

function buildChartData(records) {
  return records.map((record) => ({
    time: new Date(record.timestamp).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    cpu: record.cpu,
    memory: record.memory,
    disk: record.disk,
  }));
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState([]);
  const [history, setHistory] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);

  const [selectedHours, setSelectedHours] = useState(24);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setError("");

      const [
        latestMetricsResponse,
        historyResponse,
        activeAlertsResponse,
        recentAlertsResponse,
      ] = await Promise.all([
        getLatestMetrics(),
        getAggregatedMetricHistory(selectedHours),
        getActiveAlerts(),
        getAlerts({ limit: 5 }),
      ]);

      setMetrics(latestMetricsResponse);
      setHistory(historyResponse.data);
      setActiveAlerts(activeAlertsResponse);
      setRecentAlerts(recentAlertsResponse.data);
    } catch (err) {
      console.error("Dashboard data error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedHours]);

  useEffect(() => {
    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 15000);

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const chartData = buildChartData(history);

  const averageCpu = average(metrics, "cpu_usage");
  const averageMemory = average(metrics, "memory_usage");

  if (loading) {
    return (
      <div className="text-slate-400 p-5">
        Loading server monitoring data...
      </div>
    );
  }

  if (error && metrics.length === 0) {
    return (
      <div className="bg-[#111827] border border-red-500/30 rounded-xl p-5">
        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchDashboardData}
          className="mt-3 text-sm text-blue-400"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Dashboard Overview
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Monitor your server infrastructure performance.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="text-sm text-blue-400 hover:text-blue-300"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <MetricCard
          title="Total Servers"
          value={metrics.length}
          icon={Server}
          color="blue"
          description="Servers with recorded metrics"
        />

        <MetricCard
          title="Average CPU"
          value={averageCpu.toFixed(1)}
          unit="%"
          icon={Cpu}
          color="purple"
          description="Latest readings across servers"
        />

        <MetricCard
          title="Average Memory"
          value={averageMemory.toFixed(1)}
          unit="%"
          icon={MemoryStick}
          color="green"
          description="Latest readings across servers"
        />

        <MetricCard
          title="Active Alerts"
          value={activeAlerts.length}
          icon={AlertTriangle}
          color="orange"
          description="Alerts requiring attention"
        />

      </div>

      <div className="space-y-3">
  <div className="flex items-center justify-between">
    <h2 className="text-lg font-semibold text-white">
      Server Overview
    </h2>

    <button
      onClick={() => window.location.href = "/servers"}
      className="text-sm text-blue-400 hover:text-blue-300"
    >
      View All Servers →
    </button>
  </div>

  <ServerTable servers={metrics.slice(0, 5)} />
  </div>

      <div className="space-y-5">

  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div>
      <h2 className="text-lg font-semibold text-white">
        Historical Performance
      </h2>

      <p className="text-sm text-slate-400 mt-1">
        Resource usage over the selected period
      </p>
    </div>

    <div className="flex flex-wrap gap-2">
      {TIME_RANGES.map((range) => (
        <button
          key={range.hours}
          onClick={() => setSelectedHours(range.hours)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            selectedHours === range.hours
              ? "bg-blue-600 text-white"
              : "bg-slate-800 text-slate-400 hover:text-white"
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  </div>

  {chartData.length === 0 ? (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center text-slate-400">
      No historical metrics available for this period.
    </div>
  ) : (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

      <UsageChart
        title="CPU Usage"
        data={chartData}
        dataKey="cpu"
        color="#3b82f6"
      />

      <UsageChart
        title="Memory Usage"
        data={chartData}
        dataKey="memory"
        color="#a78bfa"
      />

      <UsageChart
        title="Disk Usage"
        data={chartData}
        dataKey="disk"
        color="#22c55e"
      />

    </div>
  )}

  {/* Recent Alerts */}
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold text-white">
        Recent Alerts
      </h2>

      <button
        onClick={() => window.location.href = "/alerts"}
        className="text-sm text-blue-400 hover:text-blue-300"
      >
        View All Alerts →
      </button>
    </div>

    <AlertsPanel alerts={recentAlerts} />
  </div>

</div>
    </div>
  );
}
