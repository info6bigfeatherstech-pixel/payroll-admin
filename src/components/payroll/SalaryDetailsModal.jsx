import { X, Wallet } from "lucide-react";

function SalaryDetailsModal({ employee, onClose }) {
  if (!employee) return null;

  const grossSalary =
    employee.basicSalary +
    employee.hra +
    employee.allowances;

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Salary Details
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {employee.name} · {employee.employeeId}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">

          <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
              <Wallet size={22} />
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Net Salary
              </p>

              <h3 className="text-2xl font-bold text-slate-800">
                {formatCurrency(employee.netSalary)}
              </h3>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-800">
              Earnings
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Basic Salary</span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(employee.basicSalary)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">HRA</span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(employee.hra)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-500">Other Allowances</span>
                <span className="font-medium text-slate-700">
                  {formatCurrency(employee.allowances)}
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-3 font-bold">
                <span className="text-slate-700">Gross Salary</span>
                <span className="text-slate-800">
                  {formatCurrency(grossSalary)}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold text-slate-800">
              Deductions
            </h3>

            <div className="flex justify-between text-sm">
              <span className="text-slate-500">
                Total Deductions
              </span>

              <span className="font-semibold text-red-600">
                -{formatCurrency(employee.deductions)}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex justify-between">
              <span className="text-sm font-bold text-slate-700">
                Final Net Salary
              </span>

              <span className="text-lg font-bold text-green-600">
                {formatCurrency(employee.netSalary)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">

            <div>
              <p className="text-xs text-slate-400">
                Payment Status
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {employee.status}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Payment Date
              </p>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {employee.paymentDate || "Not paid"}
              </p>
            </div>

          </div>

          <button
            onClick={onClose}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Close
          </button>

        </div>
      </div>
    </div>
  );
}

export default SalaryDetailsModal;