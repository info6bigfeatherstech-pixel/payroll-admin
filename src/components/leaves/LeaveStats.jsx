import {
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

function LeaveStats({ leaves }) {
  const stats = [
    {
      title: "Total Requests",
      value: leaves.length,
      icon: ClipboardList,
      color: "blue",
    },
    {
      title: "Pending Requests",
      value: leaves.filter(
        (leave) => leave.status === "Pending"
      ).length,
      icon: Clock,
      color: "orange",
    },
    {
      title: "Approved Requests",
      value: leaves.filter(
        (leave) => leave.status === "Approved"
      ).length,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Rejected Requests",
      value: leaves.filter(
        (leave) => leave.status === "Rejected"
      ).length,
      icon: XCircle,
      color: "red",
    },
  ];

  const colors = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

export default LeaveStats;