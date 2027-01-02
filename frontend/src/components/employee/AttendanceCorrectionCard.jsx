import { useState } from "react";
import { AlertCircle, Clock3, Send } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const dateLabel = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export default function AttendanceCorrectionCard({ employee }) {
  const { attendance, attendanceCorrectionRequests, setAttendanceCorrectionRequests, addNotification } = useWorkspace();
  const records = attendance.filter((record) => record.employeeId === employee.employeeId).sort((a, b) => b.date.localeCompare(a.date));
  const [recordId, setRecordId] = useState(records[0]?.id ?? "");
  const [field, setField] = useState("checkIn");
  const [requestedValue, setRequestedValue] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const ownRequests = attendanceCorrectionRequests.filter((item) => item.employeeId === employee.employeeId).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  const selected = records.find((record) => String(record.id) === String(recordId));

  const submit = (event) => {
    event.preventDefault();
    if (!selected || !requestedValue || !reason.trim()) return;
    const alreadyPending = ownRequests.some((item) => item.attendanceId === selected.id && item.field === field && item.status === "Pending");
    if (alreadyPending) { setMessage("There is already a pending request for this attendance field."); return; }
    const submitted = new Date();
    const item = { id: `CORR-${employee.employeeId}-${submitted.getTime()}`, employeeId: employee.employeeId, employeeName: employee.name, attendanceId: selected.id, date: selected.date, field, requestedValue, reason: reason.trim(), status: "Pending", submittedAt: submitted.toISOString() };
    setAttendanceCorrectionRequests((current) => [item, ...current]);
    addNotification(employee.employeeId, "Attendance correction requested", `Your ${field === "checkIn" ? "check-in" : "check-out"} correction for ${dateLabel(selected.date)} is awaiting review.`, "info");
    setMessage("Correction request sent for review."); setReason(""); setRequestedValue("");
  };

  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
    <div className="mb-4 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]"><Clock3 size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Attendance correction</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Ask HR to correct a recorded check-in or check-out</p></div></div>
    {records.length ? <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2"><label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Attendance date<select value={recordId} onChange={(event) => setRecordId(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)]">{records.map((record) => <option key={record.id} value={record.id}>{dateLabel(record.date)} ({record.status})</option>)}</select></label><label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Correct field<select value={field} onChange={(event) => setField(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)]"><option value="checkIn">Check-in time</option><option value="checkOut">Check-out time</option></select></label><label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Requested time<input required type="time" value={requestedValue} onChange={(event) => setRequestedValue(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)]" /></label><label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">Reason<input required maxLength={240} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why does this record need correction?" className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)]" /></label><div className="flex items-center justify-between gap-3 sm:col-span-2"><p className="flex items-center gap-1.5 text-[10px] text-[var(--color-text-muted)]"><AlertCircle size={13} />The request requires HR or admin approval.</p><button className="flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white"><Send size={13} />Send request</button></div></form> : <p className="rounded-xl bg-[var(--color-surface-secondary)] p-3 text-xs text-[var(--color-text-muted)]">No attendance records are available to correct.</p>}
    {message && <p role="status" className="mt-3 text-xs text-[var(--color-info)]">{message}</p>}
    {ownRequests.length > 0 && <div className="mt-4 space-y-2">{ownRequests.slice(0, 4).map((request) => <div key={request.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5"><div><p className="text-[11px] font-semibold text-[var(--color-text-primary)]">{dateLabel(request.date)} · {request.field === "checkIn" ? "Check-in" : "Check-out"} to {request.requestedValue}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{request.reason}</p></div><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${request.status === "Approved" ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : request.status === "Rejected" ? "bg-[var(--color-danger-bg)] text-[var(--color-danger)]" : "bg-[var(--color-warning-bg)] text-[var(--color-warning)]"}`}>{request.status}</span></div>)}</div>}
  </section>;
}
