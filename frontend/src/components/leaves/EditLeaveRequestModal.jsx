import { useState } from "react";
import { AlertCircle, CalendarDays, FileText } from "lucide-react";
import LeaveFormModal, { leaveInputClass, leaveLabelClass } from "./LeaveFormModal";

function EditLeaveRequestModal({ leave, leaves, leaveTypes, onClose, onSave }) {
  const [leaveType, setLeaveType] = useState(leave.leaveType);
  const [fromDate, setFromDate] = useState(leave.fromDate);
  const [toDate, setToDate] = useState(leave.toDate);
  const [reason, setReason] = useState(leave.reason || "");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (!fromDate || !toDate || toDate < fromDate) {
      setError("The end date must be on or after the start date.");
      return;
    }
    const overlaps = leaves.some((item) =>
      item.id !== leave.id
      && item.employeeId === leave.employeeId
      && ["Pending", "Approved"].includes(item.status)
      && item.fromDate <= toDate
      && item.toDate >= fromDate,
    );
    if (overlaps) {
      setError("These dates overlap another pending or approved leave request.");
      return;
    }
    const days = Math.round(
      (new Date(`${toDate}T00:00:00`) - new Date(`${fromDate}T00:00:00`)) / 86400000,
    ) + 1;
    onSave({
      ...leave,
      leaveType,
      fromDate,
      toDate,
      days,
      reason: reason.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <LeaveFormModal
      title="Edit Leave Request"
      description={`${leave.name} · ${leave.employeeId}`}
      icon={CalendarDays}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Save Request"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={leaveLabelClass}>
        Leave type
        <select value={leaveType} onChange={(event) => setLeaveType(event.target.value)} className={leaveInputClass}>
          {leaveTypes.map((type) => <option key={type}>{type}</option>)}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={leaveLabelClass}>
          From date
          <input required type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} className={leaveInputClass} />
        </label>
        <label className={leaveLabelClass}>
          To date
          <input required type="date" min={fromDate || undefined} value={toDate} onChange={(event) => setToDate(event.target.value)} className={leaveInputClass} />
        </label>
      </div>
      <label className={leaveLabelClass}>
        Reason
        <span className="relative mt-1.5 block">
          <FileText size={15} className="pointer-events-none absolute left-3.5 top-3.5 text-[var(--color-text-muted)]" />
          <textarea required maxLength={500} rows={4} value={reason} onChange={(event) => setReason(event.target.value)} className={`${leaveInputClass} resize-y pl-10`} />
        </span>
      </label>
    </LeaveFormModal>
  );
}

export default EditLeaveRequestModal;
