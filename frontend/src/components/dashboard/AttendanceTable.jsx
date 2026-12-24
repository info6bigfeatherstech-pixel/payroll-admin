import {
  Clock3,
  Search,
  ArrowUpRight,
  CalendarCheck,
  Users,
  X,
} from "lucide-react";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { todayAttendance } from "../../data/dummyData";
import { useWorkspace } from "../../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../../auth/permissions";
import EmployeeHistoryModal from "../employees/EmployeeHistoryModal";

const statusStyles = {
  Present:
    "bg-[var(--color-success-bg)] text-[var(--color-success)] ring-1 ring-[var(--color-border)]",
  Absent:
    "bg-[var(--color-danger-bg)] text-[var(--color-danger)] ring-1 ring-[var(--color-border)]",
  Late:
    "bg-[var(--color-warning-bg)] text-[var(--color-warning)] ring-1 ring-[var(--color-border)]",
};

const avatarColors = [
  "bg-[var(--color-info-bg)] text-[var(--color-info)]",
  "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
  "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
];

function AttendanceTable() {
  const [search, setSearch] = useState("");
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const { employees, role } = useWorkspace();
  const canViewProfile = hasPermission(role, PERMISSIONS.EMPLOYEES_VIEW);
  const canViewCompensation = hasPermission(role, PERMISSIONS.EMPLOYEE_COMPENSATION_VIEW);

  const filteredEmployees = todayAttendance.filter((employee) =>
    `${employee.name} ${employee.employeeId} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <CalendarCheck size={21} />
          </div>

          <div>
            <h3 className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
              Today's Attendance
            </h3>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Monitor your employees' daily attendance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 transition focus-within:border-[var(--color-border-hover)] focus-within:ring-2 focus-within:ring-[var(--color-accent-light)]">
            <Search
              size={16}
              className="text-[var(--color-text-light)]"
            />

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-36 bg-transparent text-xs text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)] sm:w-44"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-[var(--color-text-muted)] transition hover:text-[var(--color-text-primary)]"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <Link
            to="/attendance"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)] transition duration-200 hover:bg-[var(--color-primary-hover)] hover:shadow-md"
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
            <tr className="border-y border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              {[
                "Employee",
                "Department",
                "Check In",
                "Check Out",
                "Attendance Status",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--color-text-muted)]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {filteredEmployees.map((employee, index) => (
              <tr
                key={employee.id}
                onClick={() => setViewingEmployee(
                  employees.find((item) => item.employeeId === employee.employeeId) || employee
                )}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setViewingEmployee(
                      employees.find((item) => item.employeeId === employee.employeeId) || employee
                    );
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View attendance and employee details for ${employee.name}`}
                className="group cursor-pointer transition-colors duration-200 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent-dark)]"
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
                      <p className="text-sm font-semibold text-[var(--color-text-secondary)] transition group-hover:text-[var(--color-text-primary)]">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-[11px] font-medium text-[var(--color-text-muted)]">
                        {employee.employeeId}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Department */}
                <td className="px-6 py-4">
                  <span className="rounded-lg bg-[var(--color-surface-secondary)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                    {employee.department}
                  </span>
                </td>

                {/* Check In */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-success)]">
                    <Clock3 size={15} />
                    {employee.checkIn || "—"}
                  </div>
                </td>

                {/* Check Out */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)]">
                    <Clock3 size={15} />
                    {employee.checkOut || "—"}
                  </div>
                </td>

                {/* Status */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[employee.status] ||
                      "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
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
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                    <Users size={22} />
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                    No employees found
                  </p>

                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Try searching with another name or employee ID.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4">
        <p className="text-xs text-[var(--color-text-muted)]">
          Showing{" "}
          <span className="font-semibold text-[var(--color-text-primary)]">
            {filteredEmployees.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-[var(--color-text-primary)]">
            {todayAttendance.length}
          </span>{" "}
          employees
        </p>

        <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
          <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />
          Attendance overview
        </div>
      </div>

      {viewingEmployee && createPortal(
        <EmployeeHistoryModal
          employee={viewingEmployee}
          canViewProfile={canViewProfile}
          canViewCompensation={canViewCompensation}
          onClose={() => setViewingEmployee(null)}
        />,
        document.body,
      )}
    </div>
  );
}

export default AttendanceTable;