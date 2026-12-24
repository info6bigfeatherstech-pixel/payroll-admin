import {
  IndianRupee,
  Users,
  CalendarDays,
  CheckCircle,
  Clock,
  ReceiptText,
} from "lucide-react";

const SalaryRecordTable = ({ records, onView }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Paid":
        return "bg-emerald-50 text-emerald-700 ring-emerald-600/10";
      case "Pending":
        return "bg-amber-50 text-amber-700 ring-amber-600/10";
      case "Processing":
        return "bg-blue-50 text-blue-700 ring-blue-600/10";
      default:
        return "bg-slate-100 text-slate-600 ring-slate-200";
    }
  };

  const avatarColors = [
    "bg-blue-50 text-blue-700",
    "bg-purple-50 text-purple-700",
    "bg-emerald-50 text-emerald-700",
    "bg-orange-50 text-orange-700",
    "bg-pink-50 text-pink-700",
  ];

  const paidCount = records.filter(
    (record) => record.status === "Paid"
  ).length;

  const pendingCount = records.filter(
    (record) => record.status === "Pending"
  ).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ReceiptText size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Employee Salary Details
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Monthly salary breakdown and payment history
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5">
          <Users size={16} className="text-slate-400" />

          <span className="text-xs font-semibold text-slate-600">
            {records.length} Records
          </span>
        </div>

      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-3 sm:px-6">

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Users size={17} />
          </div>

          <div>
            <p className="text-xs text-slate-400">Total Records</p>
            <p className="text-sm font-bold text-slate-700">
              {records.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle size={17} />
          </div>

          <div>
            <p className="text-xs text-slate-400">Paid</p>
            <p className="text-sm font-bold text-slate-700">
              {paidCount}
            </p>
          </div>
        </div>

        <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Clock size={17} />
          </div>

          <div>
            <p className="text-xs text-slate-400">Pending</p>
            <p className="text-sm font-bold text-slate-700">
              {pendingCount}
            </p>
          </div>
        </div>

      </div>

      {/* Table */}
      <div className="overflow-x-auto">

        <table className="w-full min-w-[1050px] text-left">

          <thead className="border-b border-slate-100 bg-white">
            <tr>
              {[
                "Employee",
                "Department",
                "Basic Salary",
                "Allowances",
                "Deductions",
                "Net Salary",
                "Payment Date",
                "Payment Method",
                "Reference",
                "Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {records.length > 0 ? (
              records.map((record, index) => (
                <tr
                  key={record.id}
                  onClick={() => onView?.(record)}
                  onKeyDown={(event) => {
                    if (!onView || event.target !== event.currentTarget) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onView(record);
                    }
                  }}
                  tabIndex={onView ? 0 : undefined}
                  aria-label={onView ? `View salary details for ${record.employeeName}` : undefined}
                  className={`transition-colors duration-200 hover:bg-blue-50/30 ${onView ? "cursor-pointer focus:outline-none focus-visible:bg-blue-50/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500" : ""}`}
                >

                  {/* Employee */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          avatarColors[index % avatarColors.length]
                        }`}
                      >
                        {record.employeeName
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>

                      <div>
                        <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                          {record.employeeName}
                        </p>

                        <p className="mt-1 text-xs font-medium text-slate-400">
                          {record.employeeId}
                        </p>
                      </div>

                    </div>
                  </td>

                  {/* Department */}
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                      {record.department}
                    </span>
                  </td>

                  {/* Basic Salary */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-600">
                    {formatCurrency(record.basicSalary)}
                  </td>

                  {/* Allowances */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-emerald-600">
                    +{formatCurrency(Number(record.hra || 0) + Number(record.allowances || 0))}
                  </td>

                  {/* Deductions */}
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-red-500">
                    -{formatCurrency(record.deductions)}
                  </td>

                  {/* Net Salary */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-sm font-bold text-slate-800">
                      {formatCurrency(record.netSalary)}
                    </p>
                  </td>

                  {/* Payment Date */}
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays
                        size={15}
                        className="text-slate-400"
                      />

                      {record.paymentDate || "Not Paid"}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                    {record.paymentMethod || "—"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                    {record.paymentReference || "—"}
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(
                        record.status
                      )}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {record.status}
                    </span>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <IndianRupee size={25} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-700">
                    No salary records found
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Try selecting another month or year.
                  </p>

                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:px-6">

        <p className="text-xs font-medium text-slate-400">
          Showing{" "}
          <span className="font-bold text-slate-600">
            {records.length}
          </span>{" "}
          employee salary records
        </p>

        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <CalendarDays size={14} />
          Monthly salary history
        </p>

      </div>

    </div>
  );
};

export default SalaryRecordTable;