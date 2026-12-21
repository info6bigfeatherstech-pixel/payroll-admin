import { Clock3, Search, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { todayAttendance } from "../../data/dummyData";

const statusStyles = {
  Present: "bg-green-50 text-green-700",
  Absent: "bg-red-50 text-red-700",
  Late: "bg-orange-50 text-orange-700",
};

function AttendanceTable() {
  const [search, setSearch] = useState("");

  const filteredEmployees = todayAttendance.filter((employee) =>
    `${employee.name} ${employee.employeeId} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">

        <div>
          <h3 className="text-base font-bold text-slate-800">
            Today's Attendance
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Employee attendance records for today
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
            <Search size={15} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-36 text-xs outline-none sm:w-44"
            />
          </div>

          <button className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white transition hover:bg-primary-dark">
            View All
            <ArrowUpRight size={14} />
          </button>

        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">

          <thead className="border-y border-slate-100 bg-slate-50">
            <tr>
              {[
                "Employee",
                "Department",
                "Check In",
                "Check Out",
                "Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredEmployees.map((employee) => (
              <tr
                key={employee.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {employee.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {employee.name}
                      </p>

                      <p className="mt-0.5 text-xs text-slate-400">
                        {employee.employeeId}
                      </p>
                    </div>

                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {employee.department}
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  <span className="flex items-center gap-2">
                    <Clock3 size={14} className="text-slate-400" />
                    {employee.checkIn}
                  </span>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {employee.checkOut}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[employee.status]}`}
                  >
                    {employee.status}
                  </span>
                </td>

              </tr>
            ))}

            {filteredEmployees.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-10 text-center text-sm text-slate-400"
                >
                  No employees found.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {filteredEmployees.length} of {todayAttendance.length} employees
        </p>
      </div>

    </div>
  );
}

export default AttendanceTable;