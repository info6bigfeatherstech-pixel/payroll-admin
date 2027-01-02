import { statuses } from "../../services/taskFields";

// Only the filtered total is available across pages. Each selection uses the list's server count.
export default function TaskStats({ total, filters, change }) {
  const selected = filters.status;
  return <section aria-label="Task totals" className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
    <div className="mr-auto">
      <p className="text-xs text-[var(--color-text-muted)]">Matching tasks across all pages</p>
      <strong className="text-2xl tabular-nums" aria-live="polite">{total ?? "—"}</strong>
    </div>
    {Object.entries({ "": "All statuses", ...statuses, DONE: "Completed" }).map(([key, label]) =>
      <button key={key} aria-pressed={selected === key} onClick={() => change({
        status: key,
      })} className="rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold aria-pressed:bg-[var(--color-primary)] aria-pressed:text-[var(--color-accent)]">
        {label}
      </button>)}
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={!!filters.overdue} onChange={e => change({ overdue: e.target.checked ? "true" : "" })} />
      Overdue only
    </label>
  </section>;
}
