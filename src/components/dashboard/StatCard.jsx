import {
  Users,
  UserCheck,
  UserX,
  CalendarClock,
  TrendingUp,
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
  },
  green: {
    bg: "bg-green-50",
    text: "text-green-600",
  },
  red: {
    bg: "bg-red-50",
    text: "text-red-600",
  },
  purple: {
    bg: "bg-purple-50",
    text: "text-purple-600",
  },
};

function StatCard({ stat }) {
  const Icon = iconMap[stat.color];
  const colors = colorMap[stat.color];

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card transition hover:-translate-y-1 hover:shadow-soft">

      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors.bg} ${colors.text}`}>
          <Icon size={22} />
        </div>

        <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-600">
          <TrendingUp size={13} />
          {stat.change}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          {stat.title}
        </p>

        <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-800">
          {stat.value}
        </h3>

        <p className="mt-2 text-xs text-slate-400">
          {stat.description}
        </p>
      </div>

    </div>
  );
}

export default StatCard;