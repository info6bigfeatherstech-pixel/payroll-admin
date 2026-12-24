import { useState } from "react";
import {
  Search,
  Check,
  X,
  Filter,
  CalendarDays,
  UserRound,
  Building2,
  Clock3,
  RotateCcw,
} from "lucide-react";

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Rejected: "bg-red-50 text-red-700 ring-1 ring-red-200",
  Cancelled: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const avatarColors = [
  "bg-blue-50 text-blue-700",
  "bg-purple-50 text-purple-700",
  "bg-emerald-50 text-emerald-700",
  "bg-orange-50 text-orange-700",
  "bg-pink-50 text-pink-700",
];

const leaveTypeStyles = {
  "Casual Leave": "bg-blue-50 text-blue-700",
  "Sick Leave": "bg-rose-50 text-rose-700",
  "Earned Leave": "bg-purple-50 text-purple-700",
  "Unpaid Leave": "bg-slate-100 text-slate-600",
};

function LeaveTable({ leaves, onView, onDecision, leaveTypes = [] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredLeaves = leaves.filter((leave) => {
    const searchValue = search.toLowerCase();

    const matchesSearch = [
      leave.name,
      leave.employeeId,
      leave.department,
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      statusFilter === "All" || leave.status === statusFilter;

    const matchesType =
      typeFilter === "All" || leave.leaveType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const formatDate = (date) => {
    if (!date) return "--";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "--";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
  };

  const hasFilters =
    search !== "" || statusFilter !== "All" || typeFilter !== "All";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Table Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays size={18} />
            </div>

            <h3 className="text-base font-bold text-slate-800">
              Leave Applications
            </h3>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Review, track and manage employee leave requests.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">

          {/* Search */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-full text-sm outline-none placeholder:text-slate-400 sm:w-40"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Leave Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
          >
            <option value="All">All Leave Types</option>
            {leaveTypes.map((type) => <option key={type}>{type}</option>)}
          </select>

        </div>
      </div>

      {/* Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 px-5 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Filter size={14} />
          <span>
            Showing <strong className="text-slate-800">{filteredLeaves.length}</strong> of{" "}
            <strong className="text-slate-800">{leaves.length}</strong> requests
          </span>
        </div>

        {hasFilters && (
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
          >
            <RotateCcw size={13} />
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-left">

          <thead className="border-b border-slate-100 bg-white">
            <tr>
              {[
                "Employee",
                "Leave Type",
                "Leave Duration",
                "Days",
                "Applied On",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredLeaves.map((leave, index) => {
              const initials = String(leave.name || "NA")
                .split(" ")
                .filter(Boolean)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              const avatarColor =
                avatarColors[index % avatarColors.length];

              const leaveTypeStyle =
                leaveTypeStyles[leave.leaveType] ||
                "bg-slate-100 text-slate-600";

              const statusStyle =
                statusStyles[leave.status] ||
                "bg-slate-100 text-slate-600";

              return (
                <tr
                  key={leave.id}
                  onClick={() => onView(leave)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onView(leave);
                    }
                  }}
                  tabIndex={0}
                  aria-label={`View leave request details for ${leave.name}`}
                  className="group cursor-pointer transition duration-200 hover:bg-blue-50/30 focus:outline-none focus-visible:bg-blue-50/50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                >

                  {/* Employee */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${avatarColor}`}
                      >
                        {initials}
                      </div>

                      <div>
                        <p className="whitespace-nowrap text-sm font-bold text-slate-700">
                          {leave.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {leave.employeeId}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                          <Building2 size={11} />
                          {leave.department || "Not specified"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Leave Type */}
                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold ${leaveTypeStyle}`}
                    >
                      {leave.leaveType}
                    </span>
                  </td>

                  {/* Leave Duration */}
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2">
                      <CalendarDays
                        size={15}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />

                      <div className="text-xs">
                        <p className="whitespace-nowrap font-semibold text-slate-700">
                          {formatDate(leave.fromDate)}
                        </p>
                        <p className="mt-1 whitespace-nowrap text-slate-400">
                          To {formatDate(leave.toDate)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Days */}
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                      <Clock3 size={13} />
                      {leave.days} {leave.days === 1 ? "Day" : "Days"}
                    </span>
                  </td>

                  {/* Applied On */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap text-xs font-medium text-slate-500">
                      {formatDate(leave.appliedOn)}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {leave.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      {leave.status === "Pending" && (
                        <>
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              onDecision(leave, "Approved");
                            }}
                            title="Approve request"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-emerald-600 transition hover:bg-emerald-50"
                          >
                            <Check size={18} />
                          </button>

                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              onDecision(leave, "Rejected");
                            }}
                            title="Reject request"
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-red-500 transition hover:bg-red-50"
                          >
                            <X size={18} />
                          </button>
                        </>
                      )}

                    </div>
                  </td>

                </tr>
              );
            })}

            {/* Empty State */}
            {filteredLeaves.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <UserRound size={25} />
                  </div>

                  <h4 className="mt-4 text-sm font-bold text-slate-700">
                    No leave applications found
                  </h4>

                  <p className="mt-1 text-xs text-slate-400">
                    Try changing your search or filter criteria.
                  </p>

                  {hasFilters && (
                    <button
                      onClick={clearFilters}
                      className="mt-4 rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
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
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
        <p className="text-xs text-slate-400">
          Showing {filteredLeaves.length} leave applications
        </p>

        <span className="text-xs font-medium text-slate-400">
          Leave Management
        </span>
      </div>

    </div>
  );
}

export default LeaveTable;