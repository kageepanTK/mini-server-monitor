
import { Activity, MoreHorizontal } from "lucide-react";

const sampleServers = [
  {
    id: 1,
    name: "ubuntu-wsl-01",
    hostname: "ubuntu",
    cpu: 45,
    memory: 62,
    disk: 38,
    status: "Online",
  },
  {
    id: 2,
    name: "server-02",
    hostname: "production-server",
    cpu: 93,
    memory: 55,
    disk: 40,
    status: "High Usage",
  },
  {
    id: 3,
    name: "server-03",
    hostname: "development-server",
    cpu: 28,
    memory: 41,
    disk: 72,
    status: "Online",
  },
];

function UsageBar({ value }) {
  const color =
    value >= 90
      ? "bg-red-500"
      : value >= 75
      ? "bg-yellow-500"
      : "bg-blue-500";

  return (
    <div className="flex items-center gap-3 min-w-28">
      <div className="w-20 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>

      <span className="text-sm text-slate-300">
        {value}%
      </span>
    </div>
  );
}

export default function ServerTable() {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden">

      <div className="p-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Server Monitoring
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Current resource usage across servers
          </p>
        </div>

        <button className="text-sm text-blue-400 hover:text-blue-300">
          View all servers
        </button>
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

            {sampleServers.map((server) => (
              <tr
                key={server.id}
                className="hover:bg-slate-800/30 transition"
              >

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Activity size={18} className="text-blue-400" />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-white">
                        {server.name}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {server.hostname}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4">
                  <UsageBar value={server.cpu} />
                </td>

                <td className="px-5 py-4">
                  <UsageBar value={server.memory} />
                </td>

                <td className="px-5 py-4">
                  <UsageBar value={server.disk} />
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      server.status === "Online"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {server.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button className="text-slate-400 hover:text-white">
                    <MoreHorizontal size={20} />
                  </button>
                </td>

              </tr>
            ))}

          </tbody>
        </table>
      </div>
    </div>
  );
}
