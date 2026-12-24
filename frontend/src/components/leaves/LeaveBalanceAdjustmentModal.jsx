import { useId, useState } from "react";
import { AlertCircle, CalendarDays, MessageSquareText } from "lucide-react";
import LeaveFormModal, { leaveInputClass, leaveLabelClass } from "./LeaveFormModal";

function LeaveBalanceAdjustmentModal({ employee, period: initialPeriod, nextAdjustmentNumber, onClose, onSave }) {
  const adjustmentId = useId();
  const today = new Date();
  const currentPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const [period, setPeriod] = useState(initialPeriod || currentPeriod);
  const [direction, setDirection] = useState("Increase");
  const [days, setDays] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const amount = Number(days);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an adjustment greater than zero.");
      return;
    }
    if (!reason.trim()) {
      setError("Enter a reason for this balance adjustment.");
      return;
    }
    const [year, month] = period.split("-");
    onSave({
      id: `${adjustmentId}-${nextAdjustmentNumber}`,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      period,
      month: `${year}-${month}`,
      days: direction === "Increase" ? amount : -amount,
      reason: reason.trim(),
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <LeaveFormModal
      title="Adjust Leave Balance"
      description={`${employee.name} · ${employee.employeeId}`}
      icon={CalendarDays}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Save Adjustment"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={leaveLabelClass}>
          Balance period
          <span className="relative mt-1.5 block">
            <CalendarDays size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input required type="month" value={period} onChange={(event) => setPeriod(event.target.value)} className={`${leaveInputClass} pl-10`} />
          </span>
        </label>
        <label className={leaveLabelClass}>
          Adjustment
          <select value={direction} onChange={(event) => setDirection(event.target.value)} className={leaveInputClass}>
            <option>Increase</option>
            <option>Decrease</option>
          </select>
        </label>
      </div>
      <label className={leaveLabelClass}>
        Days
        <input required type="number" min="0.5" step="0.5" value={days} onChange={(event) => setDays(event.target.value)} className={leaveInputClass} />
      </label>
      <label className={leaveLabelClass}>
        Reason
        <span className="relative mt-1.5 block">
          <MessageSquareText size={15} className="pointer-events-none absolute left-3.5 top-3.5 text-[var(--color-text-muted)]" />
          <textarea required maxLength={300} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain why the employee balance is changing" className={`${leaveInputClass} resize-y pl-10`} />
        </span>
      </label>
    </LeaveFormModal>
  );
}

export default LeaveBalanceAdjustmentModal;
