
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Cpu,
  MemoryStick,
  HardDrive,
  TrendingUp,
  RefreshCw,
  Activity,
} from "lucide-react";

import {
  getLatestMetrics,
  getMetricHistory,
  getAggregatedMetricHistory,
} from "../services/metricService";

import UsageChart from "../components/dashboard/UsageChart";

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
      (total, record) => total + Number(record[field] ?? 0),
      0
    ) / records.length
  );
}

function SummaryCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-white mt-5">
        {value.toFixed(1)}%
      </h2>

      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>
    </div>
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
    cpu: Number(record.cpu),
    memory: Number(record.memory),
    disk: Number(record.disk),
  }));
}

function formatTimestamp(timestamp) {
  if (!timestamp) return "Unknown";

  return new Date(timestamp).toLocaleString();
}

export default function Metrics() {
  const [servers, setServers] = useState([]);
  const [history, setHistory] = useState([]);
  const [rawMetrics, setRawMetrics] = useState([]);

  const [selectedHours, setSelectedHours] = useState(24);
  const [selectedServer, setSelectedServer] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const PAGE_SIZE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const fetchMetrics = useCallback(async () => {
    try {
      setError("");

      const serverId =
        selectedServer === "ALL" ? null : selectedServer;

      const [
        latestResponse,
        historyResponse,
        rawResponse,
      ] = await Promise.all([
        getLatestMetrics(),
        getAggregatedMetricHistory(selectedHours, serverId),
        getMetricHistory({
          hours: selectedHours,
          limit: 100,
          ...(serverId ? { server_id: serverId } : {}),
        }),
      ]);

      setServers(latestResponse);
      setHistory(historyResponse.data ?? []);
      setRawMetrics(rawResponse.data ?? []);

    } catch (err) {
      console.error("Metrics page error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load metrics information."
      );
    } finally {
      setLoading(false);
    }
  }, [selectedHours, selectedServer]);

  useEffect(() => {
    fetchMetrics();

    const interval = setInterval(fetchMetrics, 15000);

    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const chartData = useMemo(
    () => buildChartData(history),
    [history]
  );

  const averageCpu = average(history, "cpu");
  const averageMemory = average(history, "memory");
  const averageDisk = average(history, "disk");

  const peakCpu = history.length
    ? Math.max(...history.map((item) => Number(item.cpu)))
    : 0;

    // Reset pagination when the selected filters change
useEffect(() => {
  setCurrentPage(1);
}, [selectedHours, selectedServer]);

const totalPages = Math.max(
  1,
  Math.ceil(rawMetrics.length / PAGE_SIZE)
);

// Keep page number valid after automatic refresh
useEffect(() => {
  setCurrentPage((page) => Math.min(page, totalPages));
}, [totalPages]);

const paginatedMetrics = useMemo(() => {
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  return rawMetrics.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
}, [rawMetrics, currentPage]);

  if (loading) {
    return (
      <div className="p-5 text-slate-400">
        Loading metrics...
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Metrics & Performance
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Analyse historical resource usage across your servers.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchMetrics();
          }}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400 text-sm">
          {error}
          <button
            onClick={() => {
              setLoading(true);
              fetchMetrics();
            }}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

          <div>
            <h2 className="text-white font-semibold">
              Filter Metrics
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Select a server and historical period.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <select
              value={selectedServer}
              onChange={(event) =>
                setSelectedServer(event.target.value)
              }
              className="bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="ALL">All Servers</option>

              {servers.map((server) => (
                <option
                  key={server.server_id}
                  value={server.server_id}
                >
                  {server.hostname || server.server_id}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-2">
              {TIME_RANGES.map((range) => (
                <button
                  key={range.hours}
                  onClick={() => setSelectedHours(range.hours)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium ${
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
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <SummaryCard
          title="Average CPU"
          value={averageCpu}
          icon={Cpu}
          color="bg-blue-500/10 text-blue-400"
          description="Average aggregated usage"
        />

        <SummaryCard
          title="Average Memory"
          value={averageMemory}
          icon={MemoryStick}
          color="bg-purple-500/10 text-purple-400"
          description="Average aggregated usage"
        />

        <SummaryCard
          title="Average Disk"
          value={averageDisk}
          icon={HardDrive}
          color="bg-green-500/10 text-green-400"
          description="Average aggregated usage"
        />

        <SummaryCard
          title="Peak CPU"
          value={peakCpu}
          icon={TrendingUp}
          color="bg-orange-500/10 text-orange-400"
          description="Highest CPU bucket average"
        />

      </div>

      {/* Charts */}
      <div className="space-y-5">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Historical Resource Usage
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Aggregated readings over the selected period.
          </p>
        </div>

        {chartData.length === 0 ? (
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-10 text-center">
            <Activity
              size={32}
              className="text-slate-500 mx-auto mb-3"
            />

            <p className="text-slate-400">
              No historical metrics available for this selection.
            </p>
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
      </div>

      {/* Historical records */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

        <div className="p-5">
          <h2 className="text-lg font-semibold text-white">
            Historical Metric Records
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Latest raw metric records within the selected period.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-slate-800/50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-4">Server</th>
                <th className="px-5 py-4">CPU</th>
                <th className="px-5 py-4">Memory</th>
                <th className="px-5 py-4">Disk</th>
                <th className="px-5 py-4">Timestamp</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">

              {rawMetrics.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center p-8 text-slate-400"
                  >
                    No metric records available.
                  </td>
                </tr>
              ) : (
                paginatedMetrics.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm text-white">
                        {record.hostname || "Unknown"}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {record.server_id}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {Number(record.cpu_usage).toFixed(1)}%
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {Number(record.memory_usage).toFixed(1)}%
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-300">
                      {Number(record.disk_usage).toFixed(1)}%
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-400">
                      {formatTimestamp(record.created_at)}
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
    {rawMetrics.length === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1}
    {" "}to{" "}
    {Math.min(currentPage * PAGE_SIZE, rawMetrics.length)}
    {" "}of {rawMetrics.length} records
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

    </div>
  );
}
