import {
  X,
  Wallet,
  UserRound,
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

  const basicSalary = Number(employee.basicSalary || 0);
  const hra = Number(employee.hra || 0);
  const allowances = Number(employee.allowances || 0);
  const deductions = Number(employee.deductions || 0);

  const grossSalary = basicSalary + hra + allowances;
  const netSalary = Number(employee.netSalary || 0);

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const statusStyles = {
    Paid: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    Processing: "bg-blue-50 text-blue-700",
    "On Hold": "bg-red-50 text-red-700",
  };

  const isPaid = employee.status === "Paid";

  return (
    <div
      className="fixed left-0 top-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xl sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/50 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur-md sm:px-6">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ReceiptText size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Salary Details
              </h2>

              <p className="mt-0.5 text-xs text-slate-400">
                Employee salary breakdown and payment information
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={19} />
          </button>

        </div>

        <div className="space-y-6 p-5 sm:p-6">

          {/* Employee Information */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                {employee.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {employee.name}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {employee.employeeId}
                </p>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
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
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#172d50] via-[#1d4275] to-[#2563a6] p-5 text-white shadow-lg sm:p-6">

            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[25px] border-white/5" />
            <div className="absolute -bottom-16 right-16 h-36 w-36 rounded-full bg-blue-400/10 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-100">
                  <Wallet size={17} />
                  Net Salary
                </div>

                <h3 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  {formatCurrency(netSalary)}
                </h3>

                <p className="mt-2 text-xs text-blue-100/80">
                  Final payable salary after deductions
                </p>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                <IndianRupee size={28} />
              </div>
            </div>

          </div>

          {/* Earnings */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <TrendingUp size={17} />
              </div>

              <h3 className="text-sm font-bold text-slate-800">
                Earnings Breakdown
              </h3>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-100">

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

              <div className="flex items-center justify-between bg-emerald-50/50 px-4 py-3.5">
                <span className="text-sm font-bold text-slate-700">
                  Gross Salary
                </span>

                <span className="text-sm font-bold text-emerald-700">
                  {formatCurrency(grossSalary)}
                </span>
              </div>

            </div>
          </div>

          {/* Deductions */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <ReceiptText size={17} />
              </div>

              <h3 className="text-sm font-bold text-slate-800">
                Deductions
              </h3>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50/50 px-4 py-4">
              <span className="text-sm font-medium text-slate-600">
                Total Deductions
              </span>

              <span className="text-sm font-bold text-red-600">
                -{formatCurrency(deductions)}
              </span>
            </div>
          </div>

          {/* Payment Information */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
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

            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              onClick={onClose}
              className="rounded-xl bg-primary px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark hover:shadow-md"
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