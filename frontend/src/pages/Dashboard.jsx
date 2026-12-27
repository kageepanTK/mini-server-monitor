import {
  Server,
  Cpu,
  MemoryStick,
  AlertTriangle,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import ServerTable from "../components/servers/ServerTable";
import UsageChart from "../components/dashboard/UsageChart";
import AlertsPanel from "../components/alerts/AlertsPanel";

export default function Dashboard() {

     const usageData = [
  { time: "10:00", cpu: 35, memory: 42, disk: 30 },
  { time: "10:05", cpu: 40, memory: 45, disk: 32 },
  { time: "10:10", cpu: 55, memory: 48, disk: 35 },
  { time: "10:15", cpu: 48, memory: 50, disk: 36 },
  { time: "10:20", cpu: 65, memory: 54, disk: 38 },
  { time: "10:25", cpu: 58, memory: 56, disk: 40 },
  { time: "10:30", cpu: 72, memory: 60, disk: 42 },
];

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
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

  <UsageChart
    title="CPU Usage"
    data={usageData}
    dataKey="cpu"
    color="#3b82f6"
  />

  <UsageChart
    title="Memory Usage"
    data={usageData}
    dataKey="memory"
    color="#a78bfa"
  />

  <UsageChart
    title="Disk Usage"
    data={usageData}
    dataKey="disk"
    color="#22c55e"
  />

  <AlertsPanel />

</div>

    </div>
    

  );

 

}