
import { AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function AlertsPanel({ alerts = [] }) {
  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5">

      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-semibold text-white">
          Recent Alerts
        </h2>

        <span className="text-sm text-slate-400">
          {alerts.filter(
            (alert) => alert.status?.toUpperCase() === "ACTIVE"
          ).length} Active
        </span>
      </div>

      <div className="space-y-4">

        {alerts.length === 0 ? (
          <p className="text-sm text-slate-400 py-5">
            No alerts recorded.
          </p>
        ) : (
          alerts.map((alert) => {
            const active = alert.status?.toUpperCase() === "ACTIVE";

            return (
              <div
                key={alert.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4 last:border-0"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {active ? (
                      <AlertTriangle className="text-orange-400" size={20} />
                    ) : (
                      <CheckCircle className="text-green-400" size={20} />
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-white">
                      {alert.metric_type} — {alert.server_id}
                    </h3>

                    <p className="text-sm text-slate-400 mt-1">
                      {alert.message}
                    </p>

                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <Clock size={13} />

                      {alert.created_at
                        ? new Date(alert.created_at).toLocaleString()
                        : "Unknown time"}

                      <span>•</span>
                      {alert.value}%
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs font-medium px-3 py-1 rounded-full w-fit ${
                    active
                      ? "bg-red-500/10 text-red-400"
                      : "bg-green-500/10 text-green-400"
                  }`}
                >
                  {alert.status}
                </span>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}
