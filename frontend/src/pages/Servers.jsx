import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Server as ServerIcon,
  Wifi,
  WifiOff,
  RefreshCw,
  Search,
} from "lucide-react";

import { getLatestMetrics } from "../services/metricService";
import ServerTable from "../components/servers/ServerTable";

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

export default function Servers() {
  const [servers, setServers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const PAGE_SIZE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const fetchServers = useCallback(async () => {
    try {
      setError("");

      const response = await getLatestMetrics();

      // Supports either a direct array or an object containing data.
      const serverData = Array.isArray(response)
        ? response
        : response?.data ?? [];

      setServers(serverData);
    } catch (err) {
      console.error("Failed to fetch servers:", err);
      setError(
        err.response?.data?.detail ||
        "Unable to load server information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServers();

    const interval = setInterval(fetchServers, 15000);

    return () => clearInterval(interval);
  }, [fetchServers]);

  const onlineServers = servers.filter(
    (server) => server.status === "ONLINE"
  );

  const offlineServers = servers.filter(
    (server) => server.status === "OFFLINE"
  );

  const highUsageServers = servers.filter(
    (server) =>
      Number(server.cpu_usage) >= 90 ||
      Number(server.memory_usage) >= 90 ||
      Number(server.disk_usage) >= 85
  );

  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        (server.server_id ?? "").toLowerCase().includes(searchValue) ||
        (server.hostname ?? "").toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || server.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [servers, search, statusFilter]);

  // Reset pagination when search or status filter changes
useEffect(() => {
  setCurrentPage(1);
}, [search, statusFilter]);

const totalPages = Math.max(
  1,
  Math.ceil(filteredServers.length / PAGE_SIZE)
);

// Keep current page valid when server data changes
useEffect(() => {
  setCurrentPage((page) => Math.min(page, totalPages));
}, [totalPages]);

const paginatedServers = useMemo(() => {
  const startIndex = (currentPage - 1) * PAGE_SIZE;

  return filteredServers.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );
}, [filteredServers, currentPage]);

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Server Management
          </h1>

          <p className="text-slate-400 mt-2">
            Monitor and manage your connected server infrastructure.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchServers();
          }}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm transition"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <SummaryCard
          title="Total Servers"
          value={servers.length}
          icon={ServerIcon}
          color="bg-blue-500/10 text-blue-400"
        />

        <SummaryCard
          title="Online Servers"
          value={onlineServers.length}
          icon={Wifi}
          color="bg-green-500/10 text-green-400"
        />

        <SummaryCard
          title="Offline Servers"
          value={offlineServers.length}
          icon={WifiOff}
          color="bg-red-500/10 text-red-400"
        />

        <SummaryCard
          title="High Usage Servers"
          value={highUsageServers.length}
          icon={Activity}
          color="bg-orange-500/10 text-orange-400"
        />

      </div>

      {/* Search and filters */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">

        <div className="flex flex-col md:flex-row gap-4">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search by server ID or hostname..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-[#0b1120] border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="bg-[#0b1120] border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="ALL">All Servers</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
          </select>

        </div>

      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Server table */}
      {loading && servers.length === 0 ? (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-12 text-center text-slate-400">
          Loading server information...
        </div>
      ) : (
        <ServerTable servers={paginatedServers} />
      )}
            {/* Pagination */}
      {!loading && filteredServers.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 bg-[#111827] border border-slate-800 rounded-xl">

          <p className="text-sm text-slate-400">
            Showing {(currentPage - 1) * PAGE_SIZE + 1}
            {" "}to{" "}
            {Math.min(currentPage * PAGE_SIZE, filteredServers.length)}
            {" "}of {filteredServers.length} servers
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
      )}

      {!loading && !error && filteredServers.length === 0 && (
        <p className="text-center text-sm text-slate-500">
          No servers match your search or filter.
        </p>
      )}

      <p className="text-xs text-slate-500">
        Server information automatically refreshes every 15 seconds.
      </p>

    </div>
  );
}