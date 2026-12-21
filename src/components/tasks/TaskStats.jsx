import {
  ListTodo,
  Clock,
  CheckCircle,
  AlertCircle,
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
      icon: ListTodo,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      icon: AlertCircle,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      icon: Clock,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed",
      value: completedTasks,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-800">
                  {stat.value}
                </h3>
              </div>

              <div className={`rounded-lg p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskStats;