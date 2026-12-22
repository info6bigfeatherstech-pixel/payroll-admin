import { Check, Clock3, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const dateLabel = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function CorrectionRequestsPanel() {
  const { attendanceCorrectionRequests, setAttendanceCorrectionRequests, attendance, setAttendance, addNotification } = useWorkspace();
  const pending = attendanceCorrectionRequests.filter((request) => request.status === "Pending").sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  const review = (request, approved) => {
    if (approved) {
      setAttendance((current) => current.map((record) => record.id === request.attendanceId ? { ...record, [request.field]: request.requestedValue, [`${request.field}Corrected`]: true } : record));
    }
    setAttendanceCorrectionRequests((current) => current.map((item) => item.id === request.id ? { ...item, status: approved ? "Approved" : "Rejected", reviewedAt: new Date().toISOString() } : item));
    addNotification(request.employeeId, `Attendance correction ${approved ? "approved" : "rejected"}`, `${request.field === "checkIn" ? "Check-in" : "Check-out"} request for ${dateLabel(request.date)} was ${approved ? "approved" : "rejected"}.`, approved ? "success" : "warning");
  };
  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5"><div className="mb-4 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]"><Clock3 size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Employee correction requests</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Review self-service attendance corrections</p></div><span className="ml-auto rounded-full bg-[var(--color-warning-bg)] px-2.5 py-1 text-[10px] font-bold text-[var(--color-warning)]">{pending.length} pending</span></div>
    {pending.length ? <div className="space-y-2">{pending.map((request) => <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3"><div className="min-w-0"><p className="text-xs font-bold text-[var(--color-text-primary)]">{request.employeeName} <span className="font-normal text-[var(--color-text-muted)]">({request.employeeId})</span></p><p className="mt-1 text-[11px] text-[var(--color-text-secondary)]">{dateLabel(request.date)} · {request.field === "checkIn" ? "Check-in" : "Check-out"}: <strong>{request.requestedValue}</strong></p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{request.reason}</p></div><div className="flex gap-2"><button type="button" onClick={() => review(request, false)} className="flex items-center gap-1 rounded-lg border border-[var(--color-border)] px-2.5 py-2 text-[10px] font-bold text-[var(--color-danger)]"><X size={13} />Reject</button><button type="button" onClick={() => review(request, true)} className="flex items-center gap-1 rounded-lg bg-[var(--color-success)] px-2.5 py-2 text-[10px] font-bold text-white"><Check size={13} />Approve</button></div></article>)}</div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">There are no pending employee correction requests.</p>}
  </section>;
}
