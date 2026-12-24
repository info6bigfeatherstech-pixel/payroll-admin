import { useState } from "react";
import { AlertCircle, Calculator, CalendarDays, Users } from "lucide-react";
import PayrollFormModal, { payrollInputClass, payrollLabelClass } from "./PayrollFormModal";

function CreatePayrollRunModal({ selectedPeriod, existingPeriods, employeeCount, estimatedTotal, onClose, onCreate }) {
  const [period, setPeriod] = useState(selectedPeriod);
  const [error, setError] = useState("");
  const duplicate = existingPeriods.includes(period);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!period) {
      setError("Select a payroll month.");
      return;
    }
    if (duplicate) {
      setError("A payroll run already exists for this month.");
      return;
    }
    onCreate(period);
  };

  return (
    <PayrollFormModal
      title="Create Payroll Run"
      description="Create a new draft for the selected pay period."
      icon={Calculator}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Create Draft Run"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={payrollLabelClass}>
        Payroll month
        <span className="relative mt-1.5 block">
          <CalendarDays size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input required type="month" value={period} onChange={(event) => { setPeriod(event.target.value); setError(""); }} className={`${payrollInputClass} pl-10`} />
        </span>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><Users size={15} />Employees included</div>
          <p className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">{employeeCount}</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><Calculator size={15} />Estimated net total</div>
          <p className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">₹{Number(estimatedTotal || 0).toLocaleString("en-IN")}</p>
        </div>
      </div>
      {duplicate && <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">A run already exists for this month. Choose a different period.</p>}
      <p className="text-xs leading-5 text-[var(--color-text-muted)]">The new run starts as a draft. Review each salary before approving it.</p>
    </PayrollFormModal>
  );
}

export default CreatePayrollRunModal;
