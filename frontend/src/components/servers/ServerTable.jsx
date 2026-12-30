
import { Activity, MoreHorizontal } from "lucide-react";

function UsageBar({ value = 0 }) {
  const percentage = Number(value);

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

export default function ServerTable({ servers = [] }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

      <div className="p-5">
        <h2 className="text-lg font-semibold text-white">
          Server Monitoring
        </h2>

        <p className="text-sm text-slate-400 mt-1">
          Current resource usage across servers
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
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">

            {servers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-8 text-slate-400">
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
                      <div className="flex flex-col gap-1">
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
                            High Usage
                          </span>
                        )}

                        <span className="text-xs text-slate-500">
                          Last seen: {server.last_seen_seconds}s ago
                        </span>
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
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          highUsage
                            ? "bg-red-500/10 text-red-400"
                            : "bg-green-500/10 text-green-400"
                        }`}
                      >
                        {highUsage ? "High Usage" : "Normal"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button className="text-slate-400 hover:text-white">
                        <MoreHorizontal size={20} />
                      </button>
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
