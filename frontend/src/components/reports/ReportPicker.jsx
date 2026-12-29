import WorkspacePicker from "../WorkspacePicker";

const reports = ["Attendance Records", "Punch Logs", "Leave Requests"];

export default function ReportPicker({ active, onChange }) {
  return <WorkspacePicker label="Report type" items={reports} active={active} onChange={onChange} />;
}

export function ReportMetrics({ items }) {
  return <dl className="stats-grid grid grid-cols-2 gap-3 sm:grid-cols-4">
    {items.map(([label, value, Icon, tone]) => <div key={label} className="relative rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-sm">
      <dt className="stat-label flex flex-wrap items-center justify-between gap-1 text-xs font-semibold text-[var(--color-text-secondary)]">
        {label}<span className={"grid size-8 place-items-center rounded-xl " + tone}><Icon size={16} aria-hidden="true" /></span>
      </dt>
      <dd className="stat-value mt-1 text-2xl font-bold tabular-nums">{value}</dd>
    </div>)}
  </dl>;
}
