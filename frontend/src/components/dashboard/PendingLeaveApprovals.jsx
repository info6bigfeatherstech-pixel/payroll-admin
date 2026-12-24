import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, CalendarDays, Clock3, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext";
import LeaveDetailsModal from "../leaves/LeaveDetailsModal";

function formatDate(value) {
  if (!value) return "--";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function PendingLeaveApprovals() {
  const { leaves, setLeaves, addNotification } = useWorkspace();
  const [selectedLeave, setSelectedLeave] = useState(null);
  const pendingLeaves = leaves
    .filter((leave) => leave.status === "Pending")
    .sort((first, second) => String(second.appliedOn || "").localeCompare(String(first.appliedOn || "")));

  const handleDecision = (leave, status, remark = "") => {
    setLeaves((current) => current.map((item) => item.id === leave.id
      ? { ...item, status, adminRemark: remark }
      : item));

    if (leave.employeeId) {
      const fromDate = new Date(`${leave.fromDate}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      });
      const outcome = status === "Cancelled" ? "cancelled" : status.toLowerCase();
      addNotification(
        leave.employeeId,
        `Leave request ${outcome}`,
        `${leave.leaveType} starting ${fromDate} was ${outcome}.${remark ? ` HR note: ${remark}` : ""}`,
        status === "Approved" ? "success" : "warning",
      );
    }

    setSelectedLeave(null);
  };

  return (
    <div className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
            <CalendarDays size={21} />
          </div>
          <div>
            <h3 className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
              Requests Awaiting Review
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {pendingLeaves.length} pending {pendingLeaves.length === 1 ? "request" : "requests"}
            </p>
          </div>
        </div>

        <Link
          to="/leaves"
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-primary-hover)] hover:shadow-md"
        >
          View All
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-y border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
              {["Employee", "Leave Type", "Leave Period", "Duration", "Applied On"].map((heading) => (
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
            {pendingLeaves.slice(0, 5).map((leave) => {
              return (
                <tr
                    key={leave.id}
                    onClick={() => setSelectedLeave(leave)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedLeave(leave);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View leave request from ${leave.name}`}
                    className="cursor-pointer transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent-dark)]"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">{leave.name}</p>
                      <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                        {leave.employeeId} · {leave.department || "No department"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="rounded-lg bg-[var(--color-accent-light)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-accent-dark)]">
                        {leave.leaveType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-2">
                        <CalendarDays size={15} className="mt-0.5 shrink-0 text-[var(--color-text-muted)]" />
                        <div className="text-xs">
                          <p className="font-semibold text-[var(--color-text-primary)]">{formatDate(leave.fromDate)}</p>
                          <p className="mt-1 text-[var(--color-text-muted)]">To {formatDate(leave.toDate)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-info-bg)] px-3 py-2 text-xs font-bold text-[var(--color-info)]">
                        <Clock3 size={13} />
                        {leave.days} {leave.days === 1 ? "Day" : "Days"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-[var(--color-text-secondary)]">
                      {formatDate(leave.appliedOn)}
                    </td>
                  </tr>
              );
            })}

            {pendingLeaves.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <UserRound size={22} className="mx-auto text-[var(--color-text-light)]" />
                  <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                    No pending leave requests
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    New requests awaiting review will appear here.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4">
        <p className="text-xs text-[var(--color-text-muted)]">
          Showing {Math.min(pendingLeaves.length, 5)} of {pendingLeaves.length} pending requests
        </p>
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">Leave overview</span>
      </div>

      {selectedLeave && createPortal(
        <LeaveDetailsModal
          leave={leaves.find((leave) => leave.id === selectedLeave.id) || selectedLeave}
          onClose={() => setSelectedLeave(null)}
          onDecision={handleDecision}
        />,
        document.body,
      )}
    </div>
  );
}

export default PendingLeaveApprovals;
