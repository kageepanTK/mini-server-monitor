import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

const sampleAlerts = [
  {
    id: 1,
    server: "server-02",
    type: "CPU Usage",
    message: "CPU usage exceeded the 90% threshold.",
    value: 93,
    severity: "Critical",
    status: "Active",
    time: "2 minutes ago",
  },
  {
    id: 2,
    server: "server-03",
    type: "Disk Usage",
    message: "Disk usage is approaching the threshold.",
    value: 82,
    severity: "Warning",
    status: "Active",
    time: "10 minutes ago",
  },
  {
    id: 3,
    server: "ubuntu-wsl-01",
    type: "Memory Usage",
    message: "Memory usage returned to normal.",
    value: 65,
    severity: "Resolved",
    status: "Resolved",
    time: "30 minutes ago",
  },
];

export default function AlertsPanel() {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 mt-5">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-white">
          Recent Alerts
        </h2>

        <span className="text-sm text-slate-400">
          {sampleAlerts.filter((alert) => alert.status === "Active").length} Active
        </span>
      </div>

      <div className="space-y-4">
        {sampleAlerts.map((alert) => (
          <div
            key={alert.id}
            className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4 last:border-0"
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {alert.status === "Active" ? (
                  <AlertTriangle className="text-orange-400" size={20} />
                ) : (
                  <CheckCircle className="text-green-400" size={20} />
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-white">
                  {alert.type} — {alert.server}
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  {alert.message}
                </p>

                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <Clock size={13} />
                  {alert.time}
                  <span>•</span>
                  {alert.value}%
                </div>
              </div>
            </div>

            <span
              className={`text-xs font-medium px-3 py-1 rounded-full w-fit ${
                alert.severity === "Critical"
                  ? "bg-red-500/10 text-red-400"
                  : alert.severity === "Warning"
                  ? "bg-yellow-500/10 text-yellow-400"
                  : "bg-green-500/10 text-green-400"
              }`}
            >
              {alert.severity}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}