import { OverallProgress } from "./TaskProgress";
import { Eye } from "lucide-react";
import { priorities, statuses } from "../../services/taskFields";

export default function TaskTable({ tasks, onViewDetails }) {
  const priorityStyles = {
    High: "bg-[var(--color-danger-bg)] text-[var(--color-danger)] ring-[var(--color-danger)]/20",
    Medium: "bg-[var(--color-warning-bg)] text-[var(--color-warning)] ring-[var(--color-warning)]/20",
    Low: "bg-[var(--color-success-bg)] text-[var(--color-success)] ring-[var(--color-success)]/20",
  };

  const statusStyles = {
    "To Do":
      "border-[var(--color-warning)]/25 bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "In Progress":
      "border-[var(--color-info)]/25 bg-[var(--color-info-bg)] text-[var(--color-info)]",
    Done:
      "border-[var(--color-success)]/25 bg-[var(--color-success-bg)] text-[var(--color-success)]",
  };

  const cell = "px-5 py-4 text-sm";
  return (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">

          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              {[
                "Task Details",
                "Progress",
                "Priority",
                "Due Date",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {tasks.map(task => (
              <tr key={task.id} onClick={() => onViewDetails?.(task)}
                className="group cursor-pointer transition-colors focus-within:bg-[var(--color-surface-secondary)] hover:bg-[var(--color-surface-secondary)]">

                    {/* Task Details */}
                    <td className="px-5 py-4">
                      <div className="max-w-[280px]">
                        <p className="text-sm font-bold text-[var(--color-text-primary)] transition group-hover:text-[var(--color-accent-dark)]">
                          {task.title}
                        </p>

                        <p className="mt-1.5 truncate text-xs leading-5 text-[var(--color-text-muted)]">
                          {task.description || "No description provided"}
                        </p>

                        <span className="mt-2 inline-flex rounded-md bg-[var(--color-surface-hover)] px-2 py-1 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                          {task.project?.name || task.assignScope}
                        </span>
                      </div>
                </td>
                <td className={cell + " min-w-[250px] max-w-xs break-words"}><OverallProgress task={task} /></td>
                <td className={cell}><span className={"rounded-full px-3 py-1 text-xs font-bold ring-1 " +
                  (priorityStyles[priorities[task.priority]] || priorityStyles.High)}>{priorities[task.priority]}</span></td>
                <td className={cell + (task.overdue ? " text-[var(--color-danger)]" : "")}>
                  {task.dueDate || "No deadline"} {task.overdue && "(Overdue)"}
                </td>
                <td className={cell}><span className={"rounded-lg border px-3 py-2 text-xs font-bold " +
                  (statusStyles[statuses[task.status]] || "border-[var(--color-border)]")}>{statuses[task.status]}</span></td>
                <td className={cell}>
                        <button
                          type="button" aria-haspopup="dialog"
                          title="View Task Details"
                          aria-label={`View details for ${task.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] active:scale-95"
                        >
                          <Eye size={16} />
                        </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
  );
}
