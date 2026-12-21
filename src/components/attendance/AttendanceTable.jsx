import { useState } from "react";

import {
  Search,
  Pencil,
  Fingerprint,
  ScanFace,
  CalendarDays,
  Clock3,
  Users,
  Filter,
  X,
  ArrowUpRight,
} from "lucide-react";

const statusStyles = {
  Present: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  Absent: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
  Late: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
  "On Leave": "bg-purple-50 text-purple-700 ring-1 ring-purple-100",
};

function AttendanceTable({ records, onEdit }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = records.filter((employee) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      employee.name.toLowerCase().includes(searchValue) ||
      employee.employeeId.toLowerCase().includes(searchValue) ||
      employee.department.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      employee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getInitials = (name) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const avatarColors = [
    "bg-blue-50 text-blue-700",
    "bg-purple-50 text-purple-700",
    "bg-emerald-50 text-emerald-700",
    "bg-orange-50 text-orange-700",
    "bg-pink-50 text-pink-700",
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card">

      {/* Table Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-800">
              Employee Attendance
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Manage and review daily attendance records
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          {/* Search */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 transition focus-within:border-primary focus-within:bg-white">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 sm:w-44"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-slate-400 transition hover:text-slate-700"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
            <Filter size={15} className="text-slate-400" />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-w-0 bg-transparent py-2.5 text-sm font-medium text-slate-600 outline-none"
            >
              <option value="All">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>

        </div>
      </div>

      {/* Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/60 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Users size={15} className="text-slate-400" />
          Showing
          <span className="font-bold text-slate-700">
            {filteredRecords.length}
          </span>
          of
          <span className="font-bold text-slate-700">
            {records.length}
          </span>
          records
        </div>

        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <ArrowUpRight size={14} />
          Daily Attendance
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">

        <table className="w-full min-w-[1000px] text-left">

          <thead className="border-b border-slate-100 bg-white">
            <tr>
              {[
                "Employee",
                "Department",
                "Check In",
                "Check Out",
                "Working Hours",
                "Method",
                "Status",
                "Action",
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
                className="group transition-colors duration-200 hover:bg-blue-50/30"
              >

                {/* Employee */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        avatarColors[index % avatarColors.length]
                      }`}
                    >
                      {getInitials(employee.name)}
                    </div>

                    <div>
                      <p className="whitespace-nowrap text-sm font-bold text-slate-700">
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
                  <span className="whitespace-nowrap text-sm font-medium text-slate-600">
                    {employee.department}
                  </span>
                </td>

                {/* Check In */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Clock3 size={14} className="text-emerald-500" />
                    {employee.checkIn || "--"}
                  </div>
                </td>

                {/* Check Out */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Clock3 size={14} className="text-orange-400" />
                    {employee.checkOut || "--"}
                  </div>
                </td>

                {/* Working Hours */}
                <td className="px-5 py-4">
                  <span className="whitespace-nowrap text-sm font-semibold text-slate-600">
                    {employee.workingHours || "--"}
                  </span>
                </td>

                {/* Method */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 whitespace-nowrap">

                    {employee.method === "Biometric" ? (
                      <Fingerprint size={16} className="text-blue-600" />
                    ) : employee.method === "Face Recognition" ? (
                      <ScanFace size={16} className="text-purple-600" />
                    ) : (
                      <CalendarDays size={16} className="text-slate-400" />
                    )}

                    <span className="text-xs font-semibold text-slate-600">
                      {employee.method || "Manual"}
                    </span>
                  </div>
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                      statusStyles[employee.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {employee.status}
                  </span>
                </td>

                {/* Action */}
                <td className="px-5 py-4">
                  <button
                    onClick={() => onEdit(employee)}
                    title="Edit attendance"
                    className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-primary"
                  >
                    <Pencil size={15} />
                  </button>
                </td>

              </tr>
            ))}

            {/* Empty State */}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan="8" className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                    <Search size={24} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-700">
                    No attendance records found
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Try changing your search or status filter.
                  </p>

                  {(search || statusFilter !== "All") && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("All");
                      }}
                      className="mt-4 text-xs font-bold text-primary hover:underline"
                    >
                      Clear all filters
                    </button>
                  )}

                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:px-6">

        <p className="text-xs font-medium text-slate-400">
          Showing {filteredRecords.length} attendance records
        </p>

        <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
          Attendance Overview
        </span>

      </div>

    </div>
  );
}

export default AttendanceTable;