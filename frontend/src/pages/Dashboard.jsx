import {
  Server,
  Cpu,
  MemoryStick,
  AlertTriangle,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import ServerTable from "../components/servers/ServerTable";

export default function Dashboard() {
  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Dashboard Overview
        </h1>

        <p className="text-sm text-slate-400 mt-2">
          Monitor your server infrastructure performance.
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <MetricCard
          title="Total Servers"
          value="--"
          icon={Server}
          color="blue"
          description="Monitored servers"
        />

        <MetricCard
          title="Average CPU"
          value="--"
          unit="%"
          icon={Cpu}
          color="purple"
          description="Across monitored servers"
        />

        <MetricCard
          title="Average Memory"
          value="--"
          unit="%"
          icon={MemoryStick}
          color="green"
          description="Across monitored servers"
        />

        <MetricCard
          title="Active Alerts"
          value="--"
          icon={AlertTriangle}
          color="orange"
          description="Alerts requiring attention"
        />

      </div>

      <ServerTable />

    </div>
  );
}