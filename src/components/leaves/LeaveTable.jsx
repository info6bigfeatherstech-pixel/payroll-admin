import { useState } from "react";
import {
  Search,
  Eye,
  Check,
  X,
  Filter,
} from "lucide-react";

const statusStyles = {
  Pending: "bg-orange-50 text-orange-700",
  Approved: "bg-green-50 text-green-700",
  Rejected: "bg-red-50 text-red-700",
};

function LeaveTable({ leaves, onView, onDecision }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const filteredLeaves = leaves.filter((leave) => {
    const matchesSearch = [
      leave.name,
      leave.employeeId,
      leave.department,
    ].some((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );

    const matchesStatus =
      statusFilter === "All" ||
      leave.status === statusFilter;

    const matchesType =
      typeFilter === "All" ||
      leave.leaveType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">

      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

        <div>
          <h3 className="text-base font-bold text-slate-800">
            Leave Applications
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Review and manage employee leave requests.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={16} className="text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employee..."
              className="w-36 text-sm outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none"
          >
            <option value="All">All Leave Types</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Earned Leave">Earned Leave</option>
            <option value="Unpaid Leave">Unpaid Leave</option>
          </select>

        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left">

          <thead className="border-b border-slate-100 bg-slate-50">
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
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredLeaves.map((leave) => (
              <tr
                key={leave.id}
                className="transition hover:bg-slate-50"
              >

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {leave.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")}
                    </div>

                    <div>
                      <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                        {leave.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {leave.employeeId}
                      </p>
                    </div>

                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {leave.leaveType}
                </td>

                <td className="px-5 py-4 text-xs text-slate-600">
                  <p>{formatDate(leave.fromDate)}</p>
                  <p className="mt-1 text-slate-400">
                    to {formatDate(leave.toDate)}
                  </p>
                </td>

                <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                  {leave.days} {leave.days === 1 ? "Day" : "Days"}
                </td>

                <td className="px-5 py-4 text-sm text-slate-500">
                  {formatDate(leave.appliedOn)}
                </td>

                <td className="px-5 py-4">
                  <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[leave.status]}`}>
                    {leave.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-1">

                    <button
                      onClick={() => onView(leave)}
                      title="View details"
                      className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                    >
                      <Eye size={16} />
                    </button>

                    {leave.status === "Pending" && (
                      <>
                        <button
                          onClick={() => onDecision(leave, "Approved")}
                          title="Approve"
                          className="rounded-lg p-2 text-green-600 hover:bg-green-50"
                        >
                          <Check size={17} />
                        </button>

                        <button
                          onClick={() => onDecision(leave, "Rejected")}
                          title="Reject"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        >
                          <X size={17} />
                        </button>
                      </>
                    )}

                  </div>
                </td>

              </tr>
            ))}

            {filteredLeaves.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="px-5 py-12 text-center text-sm text-slate-400"
                >
                  No leave applications found.
                </td>
              </tr>
            )}

          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-100 px-5 py-3">
        <p className="text-xs text-slate-400">
          Showing {filteredLeaves.length} leave applications
        </p>
      </div>

    </div>
  );
}

export default LeaveTable;