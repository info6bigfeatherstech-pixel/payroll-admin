import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CalendarOff,
  ArrowUpRight,
} from "lucide-react";

function AttendanceStats({ records }) {
  const total = records.length;

  const present = records.filter(
    (item) => item.status === "Present"
  ).length;

  const absent = records.filter(
    (item) => item.status === "Absent"
  ).length;

  const late = records.filter(
    (item) => item.status === "Late"
  ).length;

  const onLeave = records.filter(
    (item) => item.status === "On Leave"
  ).length;

  const getPercentage = (value) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

  const stats = [
    {
      title: "Total Employees",
      value: total,
      subtitle: "Total attendance records",
      icon: Users,
      color: "blue",
      percentage: null,
    },
    {
      title: "Present",
      value: present,
      subtitle: "Employees present today",
      icon: UserCheck,
      color: "green",
      percentage: getPercentage(present),
    },
    {
      title: "Absent",
      value: absent,
      subtitle: "Employees absent today",
      icon: UserX,
      color: "red",
      percentage: getPercentage(absent),
    },
    {
      title: "Late Arrivals",
      value: late,
      subtitle: "Employees arriving late",
      icon: Clock,
      color: "orange",
      percentage: getPercentage(late),
    },
    {
      title: "On Leave",
      value: onLeave,
      subtitle: "Employees on leave today",
      icon: CalendarOff,
      color: "purple",
      percentage: getPercentage(onLeave),
    },
  ];

  const styles = {
    blue: {
      icon: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
      bar: "bg-[var(--color-accent)]",
      accent: "bg-[var(--color-accent-light)]",
    },
    green: {
      icon: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
      bar: "bg-[var(--color-success)]",
      accent: "bg-[var(--color-success-bg)]",
    },
    red: {
      icon: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
      bar: "bg-[var(--color-danger)]",
      accent: "bg-[var(--color-danger-bg)]",
    },
    orange: {
      icon: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
      bar: "bg-[var(--color-warning)]",
      accent: "bg-[var(--color-warning-bg)]",
    },
    purple: {
      icon: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
      bar: "bg-[var(--color-info)]",
      accent: "bg-[var(--color-info-bg)]",
    },
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const style = styles[stat.color];

        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}
              >
                <Icon size={19} strokeWidth={2} />
              </div>

              <div className={`rounded-lg p-2 ${style.accent}`}>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--color-text-muted)] transition group-hover:text-[var(--color-text-primary)]"
                />
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                {stat.title}
              </p>

              <div className="mt-1 flex items-end justify-between gap-2">
                <h3 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {stat.value}
                </h3>

                {stat.percentage !== null && (
                  <span className="mb-1 text-xs font-bold text-[var(--color-text-muted)]">
                    {stat.percentage}%
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-[11px] text-[var(--color-text-muted)]">
                {stat.subtitle}
              </p>
            </div>

            {stat.percentage !== null && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                  style={{
                    width: `${stat.percentage}%`,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default AttendanceStats;
