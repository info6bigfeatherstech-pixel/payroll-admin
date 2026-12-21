import {
  Users,
  UserCheck,
  UserX,
  CalendarClock,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

const iconMap = {
  blue: Users,
  green: UserCheck,
  red: UserX,
  purple: CalendarClock,
};

const colorMap = {
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    border: "group-hover:border-blue-200",
    glow: "bg-blue-500",
  },
  green: {
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    border: "group-hover:border-emerald-200",
    glow: "bg-emerald-500",
  },
  red: {
    bg: "bg-rose-50",
    text: "text-rose-600",
    border: "group-hover:border-rose-200",
    glow: "bg-rose-500",
  },
  purple: {
    bg: "bg-violet-50",
    text: "text-violet-600",
    border: "group-hover:border-violet-200",
    glow: "bg-violet-500",
  },
};

function StatCard({ stat }) {
  const Icon = iconMap[stat.color] || Users;
  const colors = colorMap[stat.color] || colorMap.blue;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${colors.border}`}
    >
      {/* Decorative accent */}
      <div
        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-[0.04] blur-xl transition-all duration-300 group-hover:opacity-10 ${colors.glow}`}
      />

      <div className="relative flex items-start justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors.bg} ${colors.text} transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon size={23} strokeWidth={2} />
        </div>

        <div className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
          <TrendingUp size={13} />
          {stat.change}
        </div>
      </div>

      <div className="relative mt-6">
        <p className="text-sm font-medium text-slate-500">
          {stat.title}
        </p>

        <div className="mt-1 flex items-end justify-between gap-2">
          <h3 className="text-3xl font-bold tracking-tight text-slate-900">
            {stat.value}
          </h3>

          <div className="mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition-colors group-hover:bg-slate-100 group-hover:text-slate-700">
            <ArrowUpRight size={16} />
          </div>
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-400">
          {stat.description}
        </p>
      </div>

      {/* Bottom accent */}
      <div
        className={`absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-300 group-hover:w-full ${colors.glow}`}
      />
    </div>
  );
}

export default StatCard;