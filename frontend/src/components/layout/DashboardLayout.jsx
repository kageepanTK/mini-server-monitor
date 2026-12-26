
import Sidebar from "./Sidebar";
import Header from "./Header";
import { Outlet } from "react-router-dom";

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[#0b1120] flex">

      <Sidebar />

      <div className="flex-1 min-w-0">
        <Header />

        <main className="p-8">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
