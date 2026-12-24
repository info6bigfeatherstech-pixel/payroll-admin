import { ShieldCheck, Users } from "lucide-react";
import PayrollFormModal from "./PayrollFormModal";

function ApprovePayrollRunModal({ run, onClose, onApprove }) {
  const total = run.items.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);

  const handleSubmit = (event) => {
    event.preventDefault();
    onApprove();
  };

  return (
    <PayrollFormModal
      title="Approve Payroll Run"
      description={`Review the final draft for ${run.month} ${run.year}.`}
      icon={ShieldCheck}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Approve Payroll"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
          <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><Users size={15} />Employees</div>
          <p className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">{run.items.length}</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
          <p className="text-xs text-[var(--color-text-muted)]">Net payroll total</p>
          <p className="mt-2 text-lg font-bold text-[var(--color-text-primary)]">₹{total.toLocaleString("en-IN")}</p>
        </div>
      </div>
      <p className="rounded-xl bg-[var(--color-warning-bg)] px-4 py-3 text-xs leading-5 text-[var(--color-warning)]">
        Approval locks salary edits and makes the run available for payment updates.
      </p>
    </PayrollFormModal>
  );
}

export default ApprovePayrollRunModal;
