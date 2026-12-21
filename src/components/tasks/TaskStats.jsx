import {
  ListTodo,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

const TaskStats = ({ tasks }) => {
  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      subtitle: "All assigned tasks",
      percentage: 100,
      icon: ListTodo,
      color: "blue",
      iconStyle: "bg-blue-50 text-blue-600",
      progressStyle: "bg-blue-500",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      subtitle: "Waiting to be started",
      percentage: totalTasks
        ? (pendingTasks / totalTasks) * 100
        : 0,
      icon: AlertCircle,
      color: "orange",
      iconStyle: "bg-orange-50 text-orange-600",
      progressStyle: "bg-orange-500",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      subtitle: "Currently being worked on",
      percentage: totalTasks
        ? (inProgressTasks / totalTasks) * 100
        : 0,
      icon: Clock,
      color: "purple",
      iconStyle: "bg-purple-50 text-purple-600",
      progressStyle: "bg-purple-500",
    },
    {
      title: "Completed",
      value: completedTasks,
      subtitle: "Successfully completed",
      percentage: totalTasks
        ? (completedTasks / totalTasks) * 100
        : 0,
      icon: CheckCircle,
      color: "green",
      iconStyle: "bg-green-50 text-green-600",
      progressStyle: "bg-green-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-800">
                  {stat.value}
                </h3>

                <p className="mt-1.5 text-xs text-slate-400">
                  {stat.subtitle}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 transition-transform duration-300 group-hover:scale-110">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconStyle}`}
                >
                  <Icon size={21} strokeWidth={2} />
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  Task distribution
                </span>

                <span className="text-xs font-bold text-slate-600">
                  {stat.percentage.toFixed(0)}%
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${stat.progressStyle}`}
                  style={{
                    width: `${stat.percentage}%`,
                  }}
                />
              </div>
            </div>

            {/* Bottom Indicator */}
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-400">
                Task Summary
              </span>

              <ArrowUpRight
                size={17}
                className="text-slate-300 transition-colors group-hover:text-blue-600"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskStats;