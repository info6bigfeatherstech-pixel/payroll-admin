import {
  Clock3,
  Search,
  ArrowUpRight,
  CalendarCheck,
  Users,
  X,
} from "lucide-react";

import { useState } from "react";
import { Link } from "react-router-dom";
import { todayAttendance } from "../../data/dummyData";

const statusStyles = {
  Present: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100",
  Absent: "bg-rose-50 text-rose-700 ring-1 ring-rose-100",
  Late: "bg-amber-50 text-amber-700 ring-1 ring-amber-100",
};

const avatarColors = [
  "bg-blue-50 text-blue-700",
  "bg-violet-50 text-violet-700",
  "bg-emerald-50 text-emerald-700",
  "bg-amber-50 text-amber-700",
  "bg-rose-50 text-rose-700",
];

function AttendanceTable() {
  const [search, setSearch] = useState("");

  const filteredEmployees = todayAttendance.filter((employee) =>
    `${employee.name} ${employee.employeeId} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarCheck size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-800">
              Today's Attendance
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Monitor your employees' daily attendance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50">
            <Search size={16} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-36 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400 sm:w-44"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-slate-400 transition hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <Link
            to="/attendance"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-dark"
          >
            View All
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">

          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/80">
              {[
                "Employee",
                "Department",
                "Check In",
                "Check Out",
                "Attendance Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-6 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredEmployees.map((employee, index) => (
              <tr
                key={employee.id}
                className="group transition-colors duration-200 hover:bg-blue-50/30"
              >
                {/* Employee */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                        avatarColors[index % avatarColors.length]
                      }`}
                    >
                      {employee.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-700 transition group-hover:text-blue-700">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-[11px] font-medium text-slate-400">
                        {employee.employeeId}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Department */}
                <td className="px-6 py-4">
                  <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                    {employee.department}
                  </span>
                </td>

                {/* Check In */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <Clock3 size={15} className="text-emerald-500" />
                    {employee.checkIn || "—"}
                  </div>
                </td>

                {/* Check Out */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                    <Clock3 size={15} className="text-slate-400" />
                    {employee.checkOut || "—"}
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[employee.status] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {employee.status}
                  </span>
                </td>
              </tr>
            ))}

            {filteredEmployees.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                    <Users size={22} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No employees found
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Try searching with another name or employee ID.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
        <p className="text-xs text-slate-400">
          Showing <span className="font-semibold text-slate-600">{filteredEmployees.length}</span> of{" "}
          <span className="font-semibold text-slate-600">{todayAttendance.length}</span> employees
        </p>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Attendance overview
        </div>
      </div>

    </div>
  );
}

export default AttendanceTable;