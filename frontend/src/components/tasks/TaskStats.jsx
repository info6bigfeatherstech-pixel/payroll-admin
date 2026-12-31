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
    (task) => task.status === "TODO"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const colorStyles = {
    blue: {
      icon: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
      progress: "bg-[var(--color-accent)]",
    },
    orange: {
      icon: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
      progress: "bg-[var(--color-warning)]",
    },
    purple: {
      icon: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
      progress: "bg-[var(--color-info)]",
    },
    green: {
      icon: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
      progress: "bg-[var(--color-success)]",
    },
  };

  const stats = [
    {
      title: "Tasks on this page",
      value: totalTasks,
      subtitle: "Current results",
      percentage: totalTasks ? 100 : 0,
      icon: ListTodo,
      color: "blue",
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
    },
  ];

  return (
    <div className="stats-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const styles = colorStyles[stat.color];

        return (
          <div
            key={stat.title}
            className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <p className="stat-label text-sm font-semibold text-[var(--color-text-secondary)]">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {stat.value}
                </h3>

                <p className="stat-detail mt-1.5 text-xs text-[var(--color-text-muted)]">
                  {stat.subtitle}<span className="hidden lg:inline"> ({stat.percentage.toFixed(0)}%)</span>
                </p>
              </div>

              <div className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-surface-secondary)] transition-transform duration-300 group-hover:scale-105">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${styles.icon}`}
                >
                  <Icon size={21} strokeWidth={2} />
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="lg:hidden mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-text-muted)]">
                  Task distribution
                </span>

                <span className="text-xs font-bold text-[var(--color-text-secondary)]">
                  {stat.percentage.toFixed(0)}%
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${styles.progress}`}
                  style={{
                    width: `${stat.percentage}%`,
                  }}
                />
              </div>
            </div>

            {/* Bottom Indicator */}
            <div className="lg:hidden mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-xs font-medium text-[var(--color-text-muted)]">
                Task Summary
              </span>

              <ArrowUpRight
                size={17}
                className="text-[var(--color-text-light)] transition-colors group-hover:text-[var(--color-accent-dark)]"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaskStats;
