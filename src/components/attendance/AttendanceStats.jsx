import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CalendarOff,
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

  const stats = [
    {
      title: "Total Employees",
      value: total,
      icon: Users,
      color: "blue",
    },
    {
      title: "Present",
      value: present,
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Absent",
      value: absent,
      icon: UserX,
      color: "red",
    },
    {
      title: "Late",
      value: late,
      icon: Clock,
      color: "orange",
    },
    {
      title: "On Leave",
      value: onLeave,
      icon: CalendarOff,
      color: "purple",
    },
  ];

  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-100 bg-white p-5 shadow-card"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[stat.color]}`}>
              <Icon size={22} />
            </div>

            <p className="mt-4 text-sm text-slate-500">
              {stat.title}
            </p>

            <h3 className="mt-1 text-3xl font-bold text-slate-800">
              {stat.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
}

export default AttendanceStats;