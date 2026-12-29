import {
  ClipboardList,
  Clock3,
  CheckCircle,
  XCircle,
  ArrowUpRight,
} from "lucide-react";

function LeaveStats({ leaves }) {
  const total = leaves.length;

  const pending = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const approved = leaves.filter(
    (leave) => leave.status === "Approved"
  ).length;

  const rejected = leaves.filter(
    (leave) => leave.status === "Rejected"
  ).length;

  const stats = [
    {
      title: "Total Requests",
      value: total,
      description: "All leave applications",
      percentage: 100,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending Requests",
      value: pending,
      description: "Waiting for approval",
      percentage: total ? (pending / total) * 100 : 0,
      icon: Clock3,
      color: "orange",
    },
    {
      title: "Approved Requests",
      value: approved,
      description: "Successfully approved",
      percentage: total ? (approved / total) * 100 : 0,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Rejected Requests",
      value: rejected,
      description: "Declined applications",
      percentage: total ? (rejected / total) * 100 : 0,
      icon: XCircle,
      color: "red",
    },
  ];

  const colors = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      bar: "bg-blue-500",
      percentage: "text-blue-600",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600",
      bar: "bg-orange-500",
      percentage: "text-orange-600",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600",
      bar: "bg-emerald-500",
      percentage: "text-emerald-600",
    },
    red: {
      icon: "bg-red-50 text-red-600",
      bar: "bg-red-500",
      percentage: "text-red-600",
    },
  };

  return (
    <div className="stats-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const style = colors[stat.color];

        return (
          <div
            key={stat.title}
            className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="lg:hidden flex items-center justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}
              >
                <Icon size={19} strokeWidth={2} />
              </div>

              <ArrowUpRight
                size={19}
                className="text-slate-300 transition group-hover:text-slate-500"
              />
            </div>

            <div className="stat-content mt-4">
              <p className="stat-label text-[13px] font-medium text-[var(--color-text-secondary)]">
                {stat.title}
              </p>

              <h3 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                {stat.value}
              </h3>

              <p className="stat-detail mt-1.5 text-[11px] text-[var(--color-text-muted)]">
                {stat.description}<span className="hidden lg:inline"> ({stat.percentage.toFixed(0)}%)</span>
              </p>
            </div>

            <div className="lg:hidden mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Share of requests
                </span>

                <span className={`text-xs font-bold ${style.percentage}`}>
                  {stat.percentage.toFixed(0)}%
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                  style={{
                    width: `${Math.min(stat.percentage, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default LeaveStats;
