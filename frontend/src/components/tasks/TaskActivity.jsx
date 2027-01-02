import { useTaskActivityQuery } from "../../services/taskApi";
import { action } from "../DirectoryDialog";

export function Stamp({ record, prefix }) {
  const person = record.actor || record.createdBy;
  const name = prefix || person?.fullName || person?.email;
  return <p className="text-xs text-[var(--color-text-muted)]">
    {name && <strong>{name} · </strong>}
    {record.createdAt && <time dateTime={record.createdAt}>{new Date(record.createdAt).toLocaleString()}</time>}
  </p>;
}

export function TaskSkeleton({ children }) {
  return <div role="status" className="space-y-3 p-5">
    {children}
    {[1, 2, 3].map(i => <div key={i} className="h-8 animate-pulse rounded-lg bg-[var(--color-surface-secondary)]" />)}
  </div>;
}

export default function TaskActivity({ task }) {
  const { currentData, error, refetch, isFetching } = useTaskActivityQuery(task.id);
  if (error) return <p role="alert">{error.message} <button className={action} onClick={refetch}>Retry</button></p>;
  if (isFetching && !currentData) return <TaskSkeleton>Loading activity…</TaskSkeleton>;
  if (!Array.isArray(currentData)) return <p role="alert">Invalid activity response.</p>;
  if (!currentData.length) return <p>No activity recorded.</p>;
  return <ol className="ml-2 space-y-5 border-l border-[var(--color-border)] pl-5">
    {currentData.map(row => {
      const assignee = row.action.startsWith("ASSIGNEE_") && task.assignees.find(a => a.employee?.id === row.detail);
      return <li key={row.id} className="relative space-y-1">
        <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-[var(--color-accent-dark)]" />
        <h4 className="font-semibold capitalize">{row.action.toLowerCase().replaceAll("_", " ")}</h4>
        {row.detail && <p>{assignee?.employee?.fullName || row.detail}</p>}
        <Stamp record={row} />
      </li>;
    })}
  </ol>;
}
