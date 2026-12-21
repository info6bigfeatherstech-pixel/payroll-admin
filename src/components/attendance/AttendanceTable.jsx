import {
  Search,
  Pencil,
  Fingerprint,
  CalendarDays,
} from "lucide-react";

import { useState } from "react";

const statusStyles = {
  Present: "bg-green-50 text-green-700",
  Absent: "bg-red-50 text-red-700",
  Late: "bg-orange-50 text-orange-700",
  "On Leave": "bg-purple-50 text-purple-700",
};

function AttendanceTable({ records, onEdit }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredRecords = records.filter((employee) => {
    const matchesSearch =
      employee.name.toLowerCase().includes(search.toLowerCase()) ||
      employee.employeeId.toLowerCase().includes(search.toLowerCase()) ||
      employee.department.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      employee.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">

        <div>
          <h3 className="text-base font-bold text-slate-800">
            Employee Attendance
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Daily attendance records of employees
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
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
            <option value="On Leave">On Leave</option>
          </select>

        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">

        <table className="w-full min-w-[950px] text-left">

          <thead className="border-y border-slate-100 bg-slate-50">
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
                  {employee.checkIn}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {employee.checkOut}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {employee.workingHours}
                </td>

                <td className="px-5 py-4">
                  <span className="flex items-center gap-1.5 text-xs text-slate-500">
                    {employee.method === "Biometric" && (
                      <Fingerprint size={15} className="text-blue-500" />
                    )}
                    {employee.method}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[employee.status]}`}>
                    {employee.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => onEdit(employee)}
                    title="Edit attendance"
                    className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                  >
                    <Pencil size={16} />
                  </button>
                </td>

              </tr>
            ))}

            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan="8" className="px-5 py-12 text-center text-sm text-slate-400">
                  No attendance records found.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {filteredRecords.length} attendance records
        </p>
      </div>

    </div>
  );
}

export default AttendanceTable;