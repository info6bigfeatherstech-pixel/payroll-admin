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
      icon: "bg-blue-50 text-blue-600",
      bar: "bg-blue-500",
      accent: "bg-blue-50",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600",
      bar: "bg-emerald-500",
      accent: "bg-emerald-50",
    },
    red: {
      icon: "bg-rose-50 text-rose-600",
      bar: "bg-rose-500",
      accent: "bg-rose-50",
    },
    orange: {
      icon: "bg-amber-50 text-amber-600",
      bar: "bg-amber-500",
      accent: "bg-amber-50",
    },
    purple: {
      icon: "bg-purple-50 text-purple-600",
      bar: "bg-purple-500",
      accent: "bg-purple-50",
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
            className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-slate-200 hover:shadow-lg"
          >
            <div className="flex items-start justify-between">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${style.icon}`}
              >
                <Icon size={22} strokeWidth={2} />
              </div>

              <div className={`rounded-lg p-2 ${style.accent}`}>
                <ArrowUpRight
                  size={16}
                  className="text-slate-400 transition group-hover:text-slate-700"
                />
              </div>
            </div>

            <div className="mt-5">
              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <div className="mt-1 flex items-end justify-between gap-2">
                <h3 className="text-3xl font-bold tracking-tight text-slate-800">
                  {stat.value}
                </h3>

                {stat.percentage !== null && (
                  <span className="mb-1 text-xs font-bold text-slate-500">
                    {stat.percentage}%
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-slate-400">
                {stat.subtitle}
              </p>
            </div>

            {stat.percentage !== null && (
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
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