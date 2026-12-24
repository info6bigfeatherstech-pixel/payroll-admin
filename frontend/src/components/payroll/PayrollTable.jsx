import { useState } from "react";

import {
  Search,
  CheckCircle,
  Wallet,
  Users,
  Filter,
  ArrowUpRight,
  CircleDollarSign,
  Pencil,
  Banknote,
} from "lucide-react";

function PayrollTable({ records, onView, onEditSalary, onEditPayment, canEditDraft, canUpdatePayments }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = records.filter((employee) => {
    const searchMatch = [
      employee.name,
      employee.employeeId,
      employee.department,
    ].some((value) =>
      (value || "").toLowerCase().includes(search.toLowerCase())
    );

    const statusMatch =
      statusFilter === "All" ||
      employee.status === statusFilter;

    return searchMatch && statusMatch;
  });

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const statusStyles = {
    Draft: "bg-slate-100 text-slate-700 ring-slate-600/10",
    Paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    Pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
    Processing: "bg-blue-50 text-blue-700 ring-blue-600/10",
    "On Hold": "bg-red-50 text-red-700 ring-red-600/10",
  };

  const avatarColors = [
    "bg-blue-50 text-blue-700",
    "bg-purple-50 text-purple-700",
    "bg-emerald-50 text-emerald-700",
    "bg-orange-50 text-orange-700",
    "bg-pink-50 text-pink-700",
  ];

  const paidCount = records.filter(
    (employee) => employee.status === "Paid"
  ).length;

  const pendingCount = records.filter(
    (employee) => employee.status === "Pending"
  ).length;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Wallet size={21} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Employee Payroll
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Manage employee salaries and payment records
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          {/* Search */}
          <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 sm:w-44"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Filter
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-sm font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 sm:w-40"
            >
              <option value="All">All Status</option>
              <option value="Draft">Draft</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/60 p-4 sm:px-6 lg:grid-cols-3">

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
            <p className="text-xs text-slate-400">Paid Employees</p>
            <p className="text-sm font-bold text-slate-700">
              {paidCount}
            </p>
          </div>
        </div>

        <div className="col-span-2 flex items-center gap-3 lg:col-span-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <CircleDollarSign size={17} />
          </div>

          <div>
            <p className="text-xs text-slate-400">Pending Payments</p>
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
                "Payment Status",
                "Actions",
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

            {filteredRecords.map((employee, index) => (
              <tr
                key={employee.id}
                onClick={() => onView(employee)}
                onKeyDown={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onView(employee);
                  }
                }}
                tabIndex={0}
                aria-label={`View salary details for ${employee.name}`}
                className="group cursor-pointer transition-colors duration-200 hover:bg-blue-50/30 focus:outline-none focus-visible:bg-blue-50/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
              >

                {/* Employee */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        avatarColors[index % avatarColors.length]
                      }`}
                    >
                      {employee.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </div>

                    <div>
                      <p className="whitespace-nowrap text-sm font-semibold text-slate-800">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-400">
                        {employee.employeeId}
                      </p>
                    </div>

                  </div>
                </td>

                {/* Department */}
                <td className="px-5 py-4">
                  <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                    {employee.department}
                  </span>
                </td>

                {/* Basic Salary */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-slate-600">
                  {formatCurrency(employee.basicSalary)}
                </td>

                {/* Allowances */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-emerald-600">
                  +{formatCurrency(
                    (employee.hra || 0) + (employee.allowances || 0)
                  )}
                </td>

                {/* Deductions */}
                <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-red-500">
                  -{formatCurrency(employee.deductions)}
                </td>

                {/* Net Salary */}
                <td className="whitespace-nowrap px-5 py-4">
                  <p className="text-sm font-bold text-slate-800">
                    {formatCurrency(employee.netSalary)}
                  </p>
                </td>

                {/* Payment Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                      statusStyles[employee.status] ||
                      "bg-slate-100 text-slate-600 ring-slate-200"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {employee.status}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">

                    {canEditDraft && (
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onEditSalary(employee);
                        }}
                        title="Edit draft salary"
                        aria-label={`Edit draft salary for ${employee.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>
                    )}

                    {canUpdatePayments && (
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          onEditPayment(employee);
                        }}
                        title="Update payment record"
                        aria-label={`Update payment record for ${employee.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-100 text-emerald-600 transition hover:bg-emerald-50"
                      >
                        <Banknote size={16} />
                      </button>
                    )}

                  </div>
                </td>

              </tr>
            ))}

            {/* Empty State */}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan="8" className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Search size={24} />
                  </div>

                  <h4 className="mt-4 text-sm font-bold text-slate-700">
                    No payroll records found
                  </h4>

                  <p className="mt-1 text-xs text-slate-400">
                    Try changing your search or status filter.
                  </p>

                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                    }}
                    className="mt-4 text-xs font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Clear all filters
                  </button>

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
            {filteredRecords.length}
          </span>{" "}
          of{" "}
          <span className="font-bold text-slate-600">
            {records.length}
          </span>{" "}
          payroll records
        </p>

        <p className="flex items-center gap-1.5 text-xs text-slate-400">
          <ArrowUpRight size={14} />
          Salary amounts displayed in INR
        </p>

      </div>

    </div>
  );
}

export default PayrollTable;