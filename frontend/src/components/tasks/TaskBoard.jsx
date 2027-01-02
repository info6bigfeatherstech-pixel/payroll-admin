import { OverallProgress } from "./TaskProgress";
import { AlertCircle, Clock3, CheckCircle2, Ban, CalendarDays, ArrowUpRight } from "lucide-react";
import { priorities } from "../../services/taskFields";

export default function TaskBoard({ tasks, onViewDetails }) {
  const columns = [
    {
      title: "To Do",
      status: "TODO",
      icon: AlertCircle,
      color: "text-[var(--color-warning)]",
      bg: "bg-[var(--color-warning-bg)]",
      border: "border-[var(--color-warning)]/25",
      lane: "border-l-[var(--color-warning)]",
    },
    {
      title: "In Progress",
      status: "IN_PROGRESS",
      icon: Clock3,
      color: "text-[var(--color-accent-dark)]",
      bg: "bg-[var(--color-accent-light)]",
      border: "border-[var(--color-accent)]/35",
      lane: "border-l-[var(--color-accent)]",
    },
    {
      title: "Done",
      status: "DONE",
      icon: CheckCircle2,
      color: "text-[var(--color-success)]",
      bg: "bg-[var(--color-success-bg)]",
      border: "border-[var(--color-success)]/25",
      lane: "border-l-[var(--color-success)]",
    },
    ...["Blocked", "Cancelled"].map(title => ({
      title, status: title.toUpperCase(), icon: Ban, color: "text-[var(--color-text-secondary)]",
      bg: "bg-[var(--color-surface-secondary)]", border: "border-[var(--color-border)]",
      lane: "border-l-[var(--color-text-muted)]",
    })),
  ];
  return <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
    {columns.map(column => {
      const ColumnIcon = column.icon;
      const columnTasks = tasks.filter(task => task.status === column.status);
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
                      {columnTasks.length} on this page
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
          {columnTasks.map(task => <button key={task.id} onClick={() => onViewDetails(task)} aria-haspopup="dialog"
            className="group block w-full space-y-3 break-words rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left shadow-sm transition hover:border-[var(--color-accent)] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
            <span className="flex items-center justify-between gap-2">
              <span className={"rounded-full px-2.5 py-1 text-[11px] font-semibold " +
                (["URGENT", "HIGH"].includes(task.priority) ? "bg-[var(--color-danger-bg)] text-[var(--color-danger)]" :
                  "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]")}>{priorities[task.priority]} priority</span>
              <ArrowUpRight size={16} className="text-[var(--color-text-muted)] group-hover:text-[var(--color-accent-dark)]" />
            </span>
            <span className="block">
              {task.project && <span className="mb-1 block truncate text-xs text-[var(--color-text-muted)]">{task.project.name}</span>}
              <strong className="block text-sm leading-5">{task.title}</strong>
            </span>
            <OverallProgress task={task} />
            <span className={"flex items-center gap-1.5 border-t border-[var(--color-border)] pt-3 text-xs " +
              (task.overdue ? "font-semibold text-[var(--color-danger)]" : "text-[var(--color-text-muted)]")}>
              <CalendarDays size={14} />{task.overdue && "Overdue · "}{task.dueDate || "No deadline"}
            </span>
          </button>)}
          {!columnTasks.length && <p className="p-4 text-center text-xs">No tasks on this page</p>}
        </div>
      </section>;
    })}
  </div>;
}
