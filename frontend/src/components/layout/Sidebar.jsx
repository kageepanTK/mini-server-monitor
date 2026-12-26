
import {
  LayoutDashboard,
  Server,
  ChartNoAxesCombined,
  Bell,
  Settings,
  Activity,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Servers",
    path: "/servers",
    icon: Server,
  },
  {
    name: "Metrics",
    path: "/metrics",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Alerts",
    path: "/alerts",
    icon: Bell,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-[#111827] border-r border-slate-800 flex flex-col">

      <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
          <Activity size={22} className="text-white" />
        </div>

        <div>
          <h1 className="text-white font-bold text-lg">
            ServerWatch
          </h1>
          <p className="text-xs text-slate-400">
            Monitoring System
          </p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">

        <p className="text-xs uppercase tracking-wider text-slate-500 px-3 mb-4">
          Main Menu
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-blue-600/15 text-blue-400 border border-blue-500/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 px-3 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <Settings size={19} />
          <span className="text-sm">Settings</span>
        </NavLink>
      </div>

    </aside>
  );
}
