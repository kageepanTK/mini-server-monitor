import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function MetricCard({
  title,
  value,
  unit = "",
  icon: Icon,
  description,
  color = "blue",
}) {
  const colors = {
    blue: "text-blue-400 bg-blue-500/10",
    purple: "text-purple-400 bg-purple-500/10",
    green: "text-green-400 bg-green-500/10",
    orange: "text-orange-400 bg-orange-500/10",
  };

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition">

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`p-2 rounded-lg ${colors[color]}`}>
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <div className="mt-5">
        <h3 className="text-3xl font-bold text-white">
          {value}{unit}
        </h3>

        <p className="text-xs text-slate-500 mt-2">
          {description}
        </p>
      </div>

    </div>
  );
}