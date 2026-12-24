import { useState } from "react";
import { AlertCircle, CalendarDays } from "lucide-react";
import LeaveFormModal, { leaveInputClass, leaveLabelClass } from "./LeaveFormModal";

function LeavePolicyModal({ policy, onClose, onSave }) {
  const [allowance, setAllowance] = useState(String(policy.monthlyLeaveAllowance ?? 0));
  const [error, setError] = useState("");
  const leaveTypes = policy.leaveTypes || [];

  const handleSubmit = (event) => {
    event.preventDefault();
    const monthlyLeaveAllowance = Number(allowance);
    if (!Number.isFinite(monthlyLeaveAllowance) || monthlyLeaveAllowance < 0) {
      setError("Monthly allowance must be zero or more.");
      return;
    }
    onSave({ ...policy, monthlyLeaveAllowance });
  };

  return (
    <LeaveFormModal
      title="Manage Leave Policy"
      description="Set the shared monthly allowance used across leave types."
      icon={CalendarDays}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Save Policy"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={leaveLabelClass}>
        Shared monthly allowance (days)
        <input required type="number" min="0" step="0.5" value={allowance} onChange={(event) => setAllowance(event.target.value)} className={leaveInputClass} />
      </label>
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
        <p className="text-xs font-bold text-[var(--color-text-primary)]">Leave types covered by this policy</p>
        <p className="mt-2 text-xs leading-5 text-[var(--color-text-secondary)]">{leaveTypes.join(", ")}</p>
        <p className="mt-2 text-[10px] leading-4 text-[var(--color-text-muted)]">Approved days of any listed type are deducted from the same monthly balance.</p>
      </div>
    </LeaveFormModal>
  );
}

export default LeavePolicyModal;
