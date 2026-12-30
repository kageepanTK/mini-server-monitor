import { Server, Clock } from "lucide-react";

function UsageBar({ value = 0 }) {
  const percentage = Number(value) || 0;

  const color =
    percentage >= 90
      ? "bg-red-500"
      : percentage >= 75
      ? "bg-yellow-500"
      : "bg-blue-500";

  return (
    <div className="flex items-center gap-3 min-w-28">
      <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{
            width: `${Math.min(100, Math.max(0, percentage))}%`,
          }}
        />
      </div>

      <span className="text-sm text-slate-300">
        {percentage.toFixed(1)}%
      </span>
    </div>
  );
}

function formatLastSeen(seconds) {
  if (seconds == null) return "Unknown";

  const value = Math.max(0, Math.floor(Number(seconds)));

  if (!Number.isFinite(value)) return "Unknown";
  if (value < 60) return `${value}s ago`;
  if (value < 3600) return `${Math.floor(value / 60)}m ago`;

  return `${Math.floor(value / 3600)}h ago`;
}

export default function ServerTable({ servers = [] }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

      <div className="p-5">
        <h2 className="text-lg font-semibold text-white">
          Connected Servers
        </h2>

        <p className="text-sm text-slate-400 mt-1">
          Latest resource usage and server health information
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
              <th className="px-5 py-4">Usage Health</th>
              <th className="px-5 py-4">Last Seen</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">

            {servers.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="text-center p-10 text-slate-400"
                >
                  No server metrics available.
                </td>
              </tr>
            ) : (
              servers.map((server) => {
                const isOnline = server.status === "ONLINE";

                const highUsage =
                  Number(server.cpu_usage) >= 90 ||
                  Number(server.memory_usage) >= 90 ||
                  Number(server.disk_usage) >= 85;

                return (
                  <tr
                    key={server.server_id}
                    className="hover:bg-slate-800/30 transition"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                          <Server
                            size={19}
                            className="text-blue-400"
                          />
                        </div>

                        <div>
                          <p className="text-sm font-medium text-white">
                            {server.hostname || "Unknown hostname"}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            {server.server_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <UsageBar value={server.cpu_usage} />
                    </td>

                    <td className="px-5 py-4">
                      <UsageBar value={server.memory_usage} />
                    </td>

                    <td className="px-5 py-4">
                      <UsageBar value={server.disk_usage} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${
                            isOnline
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {isOnline ? "Online" : "Offline"}
                        </span>

                        {isOnline && highUsage && (
                          <span className="text-xs text-orange-400">
                            High resource usage
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Clock size={15} />
                        {formatLastSeen(server.last_seen_seconds)}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}

          </tbody>
        </table>
      </div>
    </div>
  );
}