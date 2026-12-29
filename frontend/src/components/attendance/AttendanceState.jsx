import { phase } from "../../services/attendanceRecords";

export function PhaseBadge({ row }) {
  if (row.isFinalized == null) return null;
  const tone = row.isFinalized ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
    : "bg-[var(--color-warning-bg)] text-[var(--color-warning)]";
  return <span className={"inline-block rounded-full px-2 py-1 text-[10px] font-semibold " + tone}>{phase(row)}</span>;
}

export function PersonalDay({ record, date, tone, onView }) {
  return <button type="button" onClick={() => onView(record.id)}
    className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-left hover:bg-[var(--color-surface-hover)]">
    <span className="text-xs font-bold">{date}
      {record.leave && <span className="mt-1 block text-xs font-medium">{record.leave}</span>}
      <span className="mt-1 block text-[11px] font-normal leading-5 text-[var(--color-text-secondary)]">
        In {record.checkIn || "--"} / Last punch {record.lastPunchTime || "--"} / Out {record.checkOut || "--"}
      </span>
    </span>
    <span className="flex shrink-0 flex-col items-end gap-1">
      <span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (tone || "")}>{record.status}</span>
      <PhaseBadge row={record} />
    </span>
  </button>;
}
