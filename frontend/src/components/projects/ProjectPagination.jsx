import { projectPage } from "./projectRules.js";

export default function ProjectPagination({ label = "Project pages", page, pageSize, meta, busy, onPage, onSize }) {
  const previous = projectPage(page - 1, meta?.totalPages);
  const next = projectPage(page + 1, meta?.totalPages);
  const button = "rounded-lg border border-[var(--color-border)] px-3 py-2 font-semibold hover:bg-[var(--color-surface-hover)] disabled:opacity-40";
  return <nav aria-label={label} aria-busy={busy}
    className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] px-5 py-4 text-sm">
    <label className="flex items-center gap-2">Rows per page
      <select className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
        value={pageSize} disabled={busy} onChange={event => onSize(Number(event.target.value))}>
        {[5, 10, 20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
      </select>
    </label>
    <span role="status">{busy ? "Loading page " + page + "..." : meta &&
      <>{meta.total} {meta.total === 1 ? "record" : "records"} &middot; Page {meta.totalPages ? page : 0} of {meta.totalPages}</>}</span>
    <div className="flex gap-2">
      <button className={button} disabled={busy || !meta || previous === page} onClick={() => onPage(previous)}>Previous</button>
      <button className={button} disabled={busy || !meta || next === page} onClick={() => onPage(next)}>Next</button>
    </div>
  </nav>;
}
