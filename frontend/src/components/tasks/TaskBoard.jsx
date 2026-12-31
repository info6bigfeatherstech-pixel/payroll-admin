import { AlertCircle, Clock3, CheckCircle2, Ban } from "lucide-react";
import { assigneeNames, priorities, statuses } from "../../services/taskFields";

export default function TaskBoard({ tasks, onViewDetails }) {
  const columns = [
    {
      title: "To Do",
      status: "Pending",
      icon: AlertCircle,
      color: "text-[var(--color-warning)]",
      bg: "bg-[var(--color-warning-bg)]",
      border: "border-[var(--color-warning)]/25",
      lane: "border-l-[var(--color-warning)]",
    },
    {
      title: "In Progress",
      status: "In Progress",
      icon: Clock3,
      color: "text-[var(--color-accent-dark)]",
      bg: "bg-[var(--color-accent-light)]",
      border: "border-[var(--color-accent)]/35",
      lane: "border-l-[var(--color-accent)]",
    },
    {
      title: "Completed",
      status: "Completed",
      icon: CheckCircle2,
      color: "text-[var(--color-success)]",
      bg: "bg-[var(--color-success-bg)]",
      border: "border-[var(--color-success)]/25",
      lane: "border-l-[var(--color-success)]",
    },
    ...["Blocked", "Cancelled"].map(title => ({
      title, status: title, icon: Ban, color: "text-[var(--color-text-secondary)]",
      bg: "bg-[var(--color-surface-secondary)]", border: "border-[var(--color-border)]",
      lane: "border-l-[var(--color-text-muted)]",
    })),
  ];
  return <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
    {columns.map(column => {
      const ColumnIcon = column.icon;
      const columnTasks = tasks.filter(task => statuses[task.status] === column.status);
      return <section key={column.title}
              className={`min-w-0 overflow-hidden rounded-2xl border border-l-4 border-[var(--color-border)] bg-[var(--color-surface-secondary)] shadow-sm ${column.lane}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${column.bg} ${column.color}`}
                  >
                    <ColumnIcon size={18} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                      {column.title}
                    </h3>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {columnTasks.length} tasks
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${column.bg} ${column.color} ${column.border}`}
                >
                  {columnTasks.length}
                </span>
              </div>
        <div className="space-y-3 p-3">
          {columnTasks.map(task => <button key={task.id} onClick={() => onViewDetails(task)}
            className="block w-full space-y-2 break-words rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left shadow-sm hover:border-[var(--color-accent)]">
            <span className="text-xs font-semibold text-[var(--color-accent-dark)]">{priorities[task.priority]} priority</span>
            <strong className="block">{task.title}</strong>
            <span className="block text-xs">{assigneeNames(task)}</span>
            <span className="block text-xs text-[var(--color-text-muted)]">{task.overdue && "Overdue - "}{task.dueDate || "No deadline"}</span>
          </button>)}
          {!columnTasks.length && <p className="p-4 text-center text-xs">No tasks on this page</p>}
        </div>
      </section>;
    })}
  </div>;
}
