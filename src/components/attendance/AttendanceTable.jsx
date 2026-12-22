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
  Present:
    "bg-[var(--color-success-bg)] text-[var(--color-success)] ring-1 ring-[var(--color-success)]/20",
  Absent:
    "bg-[var(--color-danger-bg)] text-[var(--color-danger)] ring-1 ring-[var(--color-danger)]/20",
  Late:
    "bg-[var(--color-warning-bg)] text-[var(--color-warning)] ring-1 ring-[var(--color-warning)]/20",
  "On Leave":
    "bg-[var(--color-info-bg)] text-[var(--color-info)] ring-1 ring-[var(--color-info)]/20",
};

function AttendanceTable({ records, onEdit, canEdit = true }) {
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
    "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    "bg-[var(--color-info-bg)] text-[var(--color-info)]",
    "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

      {/* Table Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-[var(--color-border)] p-5 sm:p-6 lg:flex-row lg:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-[var(--color-text-primary)]">
              Employee Attendance
            </h3>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Manage and review daily attendance records
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          {/* Search */}
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-2.5 transition focus-within:border-[var(--color-accent-dark)] focus-within:bg-[var(--color-surface)]">
            <Search
              size={17}
              className="shrink-0 text-[var(--color-text-muted)]"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-full bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)] sm:w-44"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-[var(--color-text-muted)] transition hover:text-[var(--color-text-primary)]"
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3">
            <Filter
              size={15}
              className="text-[var(--color-text-muted)]"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-w-0 bg-transparent py-2.5 text-sm font-medium text-[var(--color-text-secondary)] outline-none"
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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--color-surface-secondary)] px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
          <Users
            size={15}
            className="text-[var(--color-text-muted)]"
          />
          Showing
          <span className="font-bold text-[var(--color-text-primary)]">
            {filteredRecords.length}
          </span>
          of
          <span className="font-bold text-[var(--color-text-primary)]">
            {records.length}
          </span>
          records
        </div>

        <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
          <ArrowUpRight size={14} />
          Daily Attendance
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left">

          <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
            <tr>
              {[
                "Employee",
                "Department",
                "Check In",
                "Check Out",
                "Working Hours",
                "Method",
                "Status",
                ...(canEdit ? ["Action"] : []),
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">

            {filteredRecords.map((employee, index) => (
              <tr
                key={employee.id}
                className="group transition-colors duration-200 hover:bg-[var(--color-surface-secondary)]"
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
                      <p className="whitespace-nowrap text-sm font-bold text-[var(--color-text-primary)]">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-xs font-medium text-[var(--color-text-muted)]">
                        {employee.employeeId}
                      </p>
                    </div>

                  </div>
                </td>

                {/* Department */}
                <td className="px-5 py-4">
                  <span className="whitespace-nowrap text-sm font-medium text-[var(--color-text-secondary)]">
                    {employee.department}
                  </span>
                </td>

                {/* Check In */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)]">
                    <Clock3
                      size={14}
                      className="text-[var(--color-success)]"
                    />
                    {employee.checkIn || "--"}
                  </div>
                </td>

                {/* Check Out */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text-primary)]">
                    <Clock3
                      size={14}
                      className="text-[var(--color-warning)]"
                    />
                    {employee.checkOut || "--"}
                  </div>
                </td>

                {/* Working Hours */}
                <td className="px-5 py-4">
                  <span className="whitespace-nowrap text-sm font-semibold text-[var(--color-text-secondary)]">
                    {employee.workingHours || "--"}
                  </span>
                </td>

                {/* Method */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2 whitespace-nowrap">

                    {employee.method === "Biometric" ? (
                      <Fingerprint
                        size={16}
                        className="text-[var(--color-accent-dark)]"
                      />
                    ) : employee.method === "Face Recognition" ? (
                      <ScanFace
                        size={16}
                        className="text-[var(--color-info)]"
                      />
                    ) : (
                      <CalendarDays
                        size={16}
                        className="text-[var(--color-text-muted)]"
                      />
                    )}

                    <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                      {employee.method || "Manual"}
                    </span>
                  </div>
                </td>

                {/* Status */}
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                      statusStyles[employee.status] ||
                      "bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {employee.status}
                  </span>
                </td>

                {/* Action */}
                {canEdit && <td className="px-5 py-4">
                  <button
                    onClick={() => onEdit(employee)}
                    title="Edit attendance"
                    className="rounded-xl border border-[var(--color-border)] p-2.5 text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-accent-light)] hover:text-[var(--color-accent-dark)]"
                  >
                    <Pencil size={15} />
                  </button>
                </td>}

              </tr>
            ))}

            {/* Empty State */}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={canEdit ? 8 : 7} className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                    <Search size={24} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-[var(--color-text-primary)]">
                    No attendance records found
                  </h3>

                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Try changing your search or status filter.
                  </p>

                  {(search || statusFilter !== "All") && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setStatusFilter("All");
                      }}
                      className="mt-4 text-xs font-bold text-[var(--color-accent-dark)] hover:underline"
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
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-5 py-4 sm:px-6">

        <p className="text-xs font-medium text-[var(--color-text-muted)]">
          Showing {filteredRecords.length} attendance records
        </p>

        <span className="rounded-lg bg-[var(--color-surface-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)]">
          Attendance Overview
        </span>

      </div>

    </div>
  );
}

export default AttendanceTable;
