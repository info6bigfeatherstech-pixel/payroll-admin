import {
  X,
  Wallet,
  Building2,
  CalendarDays,
  CheckCircle,
  Clock,
  IndianRupee,
  TrendingUp,
  ReceiptText,
} from "lucide-react";

function SalaryDetailsModal({ employee, onClose }) {
  if (!employee) return null;

  const employeeName = employee.name || employee.employeeName || "Employee";
  const basicSalary = Number(employee.basicSalary || 0);
  const hra = Number(employee.hra || 0);
  const allowances = Number(employee.allowances || 0);
  const deductions = Number(employee.deductions || 0);

  const grossSalary = basicSalary + hra + allowances;
  const netSalary = Number(employee.netSalary || 0);

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const statusStyles = {
    Paid: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    Pending: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    Processing: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    "On Hold": "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  };

  const isPaid = employee.status === "Paid";

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="relative my-auto flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >

        {/* Header */}
        <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 bg-[var(--color-primary)] px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
              <ReceiptText size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                Payroll Management
              </p>
              <h2 className="text-lg font-bold text-white">
                Salary Details
              </h2>

              <p className="mt-1 text-xs text-white/70">
                Employee salary breakdown and payment information
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close salary details"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"
          >
            <X size={19} />
          </button>

        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">

          {/* Employee Information */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)]">
                {employeeName
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                  {employeeName}
                </h3>

                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {employee.employeeId}
                </p>
                {(employee.month || employee.year) && (
                  <p className="mt-1 text-xs font-medium text-[var(--color-text-secondary)]">
                    Salary period: {[employee.month, employee.year].filter(Boolean).join(" ")}
                  </p>
                )}

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                  <Building2 size={13} />
                  {employee.department}
                </div>
              </div>
            </div>

            <div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusStyles[employee.status] ||
                  "bg-slate-100 text-slate-600"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {employee.status}
              </span>
            </div>

          </div>

          {/* Net Salary Highlight */}
          <div className="relative overflow-hidden rounded-2xl bg-[var(--color-primary)] p-5 text-white shadow-lg sm:p-6">

            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[25px] border-white/5" />
            <div className="absolute -bottom-16 right-16 h-36 w-36 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-accent)]">
                  <Wallet size={17} />
                  Net Salary
                </div>

                <h3 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  {formatCurrency(netSalary)}
                </h3>

                <p className="mt-2 text-xs text-white/70">
                  Final payable salary after deductions
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[var(--color-accent)]/10 text-[var(--color-accent)]">
                <IndianRupee size={28} />
              </div>
            </div>

          </div>

          {/* Earnings */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-success-bg)] text-[var(--color-success)]">
                <TrendingUp size={17} />
              </div>

              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                Earnings Breakdown
              </h3>
            </div>

            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]">

              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                <span className="text-sm text-slate-500">
                  Basic Salary
                </span>

                <span className="text-sm font-semibold text-slate-700">
                  {formatCurrency(basicSalary)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                <span className="text-sm text-slate-500">
                  House Rent Allowance (HRA)
                </span>

                <span className="text-sm font-semibold text-slate-700">
                  {formatCurrency(hra)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                <span className="text-sm text-slate-500">
                  Other Allowances
                </span>

                <span className="text-sm font-semibold text-slate-700">
                  {formatCurrency(allowances)}
                </span>
              </div>

              <div className="flex items-center justify-between bg-[var(--color-success-bg)]/70 px-4 py-3.5">
                <span className="text-sm font-bold text-[var(--color-text-primary)]">
                  Gross Salary
                </span>

                <span className="text-sm font-bold text-[var(--color-success)]">
                  {formatCurrency(grossSalary)}
                </span>
              </div>

            </div>
          </div>

          {/* Deductions */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
                <ReceiptText size={17} />
              </div>

              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                Deductions
              </h3>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-4">
              <span className="text-sm font-medium text-[var(--color-text-secondary)]">
                Total Deductions
              </span>

              <span className="text-sm font-bold text-[var(--color-danger)]">
                -{formatCurrency(deductions)}
              </span>
            </div>
          </div>

          {/* Payment Information */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
                <CalendarDays size={17} />
              </div>

              <h3 className="text-sm font-bold text-slate-800">
                Payment Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <CheckCircle size={14} />
                  Payment Status
                </div>

                <p className={`mt-2 text-sm font-bold ${
                  isPaid ? "text-emerald-600" : "text-amber-600"
                }`}>
                  {employee.status}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock size={14} />
                  Payment Date
                </div>

                <p className="mt-2 text-sm font-bold text-slate-700">
                  {employee.paymentDate || "Not paid yet"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Wallet size={14} />
                  Payment Method
                </div>

                <p className="mt-2 text-sm font-bold text-slate-700">
                  {employee.paymentMethod || "Not recorded"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <ReceiptText size={14} />
                  Reference
                </div>

                <p className="mt-2 break-all text-sm font-bold text-slate-700">
                  {employee.paymentReference || "Not recorded"}
                </p>
              </div>

            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-[var(--color-border)] pt-5">
            <button
              onClick={onClose}
              className="rounded-xl bg-[var(--color-primary)] px-7 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:bg-[var(--color-primary-hover)] hover:shadow-md"
            >
              Close Details
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default SalaryDetailsModal;
