import { useState } from "react";

import {
  Search,
  Eye,
  CheckCircle,
  Clock,
} from "lucide-react";

function PayrollTable({ records, onView, onMarkPaid }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = records.filter((employee) => {
    const searchMatch = [
      employee.name,
      employee.employeeId,
      employee.department,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );

    const statusMatch =
      statusFilter === "All" ||
      employee.status === statusFilter;

    return searchMatch && statusMatch;
  });

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  const statusStyles = {
    Paid: "bg-green-50 text-green-700",
    Pending: "bg-orange-50 text-orange-700",
    "On Hold": "bg-red-50 text-red-700",
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">

      <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">

        <div>
          <h3 className="text-base font-bold text-slate-800">
            Employee Payroll
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Monthly employee salary and payment records
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={16} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-40 text-sm outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="On Hold">On Hold</option>
          </select>

        </div>
      </div>

      <div className="overflow-x-auto">

        <table className="w-full min-w-[950px] text-left">

          <thead className="border-y border-slate-100 bg-slate-50">
            <tr>
              {[
                "Employee",
                "Department",
                "Basic Salary",
                "Allowances",
                "Deductions",
                "Net Salary",
                "Payment Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredRecords.map((employee) => (
              <tr
                key={employee.id}
                className="transition hover:bg-slate-50"
              >

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {employee.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </div>

                    <div>
                      <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {employee.employeeId}
                      </p>
                    </div>

                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {employee.department}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {formatCurrency(employee.basicSalary)}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {formatCurrency(employee.hra + employee.allowances)}
                </td>

                <td className="px-5 py-4 text-sm text-red-500">
                  -{formatCurrency(employee.deductions)}
                </td>

                <td className="px-5 py-4 text-sm font-bold text-slate-800">
                  {formatCurrency(employee.netSalary)}
                </td>

                <td className="px-5 py-4">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[employee.status]}`}>
                    {employee.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">

                    <button
                      onClick={() => onView(employee)}
                      title="View salary details"
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>

                    {employee.status === "Pending" && (
                      <button
                        onClick={() => onMarkPaid(employee)}
                        title="Mark as paid"
                        className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}

                  </div>
                </td>

              </tr>
            ))}

            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan="8" className="px-5 py-12 text-center text-sm text-slate-400">
                  No payroll records found.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {filteredRecords.length} payroll records
        </p>
      </div>

    </div>
  );
}

export default PayrollTable;