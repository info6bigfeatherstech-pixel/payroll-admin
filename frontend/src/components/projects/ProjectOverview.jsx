export function ProjectStatus({ active }) {
  return <span className={"rounded-full px-3 py-1 text-xs font-semibold " + (active ? "bg-emerald-100 text-emerald-900" : "bg-slate-100 text-slate-700")}>
    {active ? "Active" : "Inactive"}
  </span>;
}

export function ProjectResult({ query, children }) {
  if (query.error) return <div role="alert" className="p-6">{query.error.message}
    <button className="ml-4 font-semibold underline" onClick={query.refetch} disabled={query.isFetching}>Retry</button>
  </div>;
  if (!query.currentData) return <div role="status" className="animate-pulse space-y-4 p-6">
    <span className="sr-only">Loading projects?</span>
    {[1, 2, 3, 4].map(i => <div key={i} className="h-10 rounded-lg bg-[var(--color-border)]" />)}
  </div>;
  return children;
}

export default function ProjectOverview({ project, timezone }) {
  const date = value => new Date(value).toLocaleString(undefined, { timeZone: timezone || undefined });
  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
    <h2 className="border-b border-[var(--color-border)] px-6 py-4 font-semibold">Overview</h2>
    <dl className="grid gap-6 p-6 sm:grid-cols-2">
      <div><dt className="mb-2 opacity-70">Project manager</dt><dd>{project.manager?.fullName || "Unassigned"}</dd></div>
      <div><dt className="mb-2 opacity-70">Status</dt><dd><ProjectStatus active={project.isActive} /></dd></div>
      <div className="sm:col-span-2"><dt className="mb-2 opacity-70">Description</dt>
        <dd className="whitespace-pre-wrap break-words">{project.description || "No description provided."}</dd></div>
      <div><dt className="mb-2 opacity-70">Created</dt><dd>{date(project.createdAt)}</dd></div>
      <div><dt className="mb-2 opacity-70">Updated</dt><dd>{date(project.updatedAt)}</dd></div>
    </dl>
  </section>;
}
