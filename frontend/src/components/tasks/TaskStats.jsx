import { statuses } from "../../services/taskFields";

// Only the filtered total is available across pages. Each selection uses the list's server count.
export default function TaskStats({ total, filters, change }) {
  const selected = filters.status;
  return <section aria-label="Task totals" className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-[var(--color-border)]">
    <div className="mr-auto flex items-center gap-2 py-2">
      <p className="text-xs text-[var(--color-text-muted)]">Matching tasks across all pages</p>
      <strong className="rounded-md bg-indigo-50 px-2 py-1 text-xs tabular-nums text-indigo-800" aria-live="polite">{total ?? "—"}</strong>
    </div>
    {Object.entries({ "": "All statuses", ...statuses, DONE: "Completed" }).map(([key, label]) =>
      <button key={key} aria-pressed={selected === key} onClick={() => change({
        status: key,
      })} className="border-b-2 border-transparent px-2.5 py-3 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-indigo-600 aria-pressed:border-indigo-600 aria-pressed:text-indigo-700">
        {label}
      </button>)}
    <label className="flex items-center gap-2 py-2 text-xs font-medium accent-indigo-600">
      <input type="checkbox" checked={!!filters.overdue} onChange={e => change({ overdue: e.target.checked ? "true" : "" })} />
      Overdue only
    </label>
  </section>;
}
