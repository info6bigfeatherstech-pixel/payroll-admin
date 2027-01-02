import { statuses } from "../../services/taskFields";

export default function TaskProgress({ task, detailed = false }) {
  return <span className="block space-y-2 text-xs">
    <span className="block font-semibold text-[var(--color-text-secondary)]">Overall · {task.progressPercent}%</span>
    {!task.assignees.length && "Unassigned"}
    {task.assignees.map(row => {
      const name = row.employee?.fullName || row.employee?.employeeCode || "Assignee";
      return <span key={row.id} className={detailed ? "block space-y-2 border-t border-[var(--color-border)] pt-3 pb-1" : "block space-y-1"}>
        <span className="flex flex-wrap items-center gap-1">
          {detailed && <span aria-hidden="true" className="mr-1 grid h-8 w-8 place-items-center rounded-full bg-[var(--color-accent-light)] font-bold text-[var(--color-accent-dark)]">{name.slice(0, 1).toUpperCase()}</span>}
          <span className={"mr-auto min-w-0 break-words " + (detailed ? "text-sm font-semibold" : "")}>{name}</span>
          <span className="rounded-md bg-[var(--color-surface-secondary)] px-1.5 py-1">{statuses[row.status]}</span>
          <b className="tabular-nums">{row.progressPercent}%</b>
        </span>
        <span role="progressbar" aria-label={name} aria-valuenow={row.progressPercent}
          className="block h-1.5 overflow-hidden rounded-full bg-[var(--color-border)]">
          <span className={"block h-full rounded-full " + (row.status === "BLOCKED" ? "bg-[var(--color-warning)]" :
            row.status === "DONE" ? "bg-[var(--color-success)]" : "bg-[var(--color-accent)]")}
            style={{ width: row.progressPercent + "%" }} />
        </span>
      </span>;
    })}
  </span>;
}

export function OverallProgress({ task, compact = false }) {
  return <span className={compact ? "flex items-center gap-2" : "block space-y-2"}>
    <span className="flex justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
      <span className={compact ? "sr-only" : undefined}>Overall progress</span> <b className="tabular-nums">{task.progressPercent}%</b>
    </span>
    <span role="progressbar" aria-label="Overall progress" aria-valuenow={task.progressPercent}
      className={"block overflow-hidden rounded-full bg-[var(--color-border)] " + (compact ? "order-first h-1 flex-1" : "h-1.5")}>
      <span className={"block h-full rounded-full transition-all " + (task.status === "DONE" ? "bg-[var(--color-success)]" :
        task.status === "BLOCKED" ? "bg-[var(--color-warning)]" : task.status === "CANCELLED" ?
          "bg-[var(--color-text-muted)]" : "bg-blue-600")} style={{ width: task.progressPercent + "%" }} />
    </span>
  </span>;
}
