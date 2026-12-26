
import { Bell, Search, UserCircle } from "lucide-react";

export default function Header() {
  return (
    <header className="h-20 bg-[#111827] border-b border-slate-800 px-8 flex items-center justify-between">

      <div>
        <h2 className="text-xl font-semibold text-white">
          Monitoring Overview
        </h2>
        <p className="text-sm text-slate-400">
          Monitor your infrastructure performance
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="flex items-center gap-2 bg-[#1e293b] px-4 py-2 rounded-lg">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none text-sm text-white w-32"
          />
        </div>

        <button className="relative text-slate-400 hover:text-white">
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-blue-400" />
          <span className="text-sm text-slate-300">
            Administrator
          </span>
        </div>

      </div>
    </header>
  );
}
