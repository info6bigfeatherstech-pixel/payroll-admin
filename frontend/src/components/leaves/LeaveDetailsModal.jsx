import { useState } from "react";
import {
  X,
  CalendarDays,
  FileText,
  Building2,
  Clock3,
  CheckCircle,
  XCircle,
  ShieldCheck,
  CalendarCheck,
  ClipboardList,
  MessageSquareText,
  Pencil,
} from "lucide-react";

function LeaveDetailsModal({ leave, onClose, onDecision, canEdit = false, onEdit }) {
  const [remark, setRemark] = useState("");

  if (!leave) return null;

  const formatDate = (date) => {
    if (!date) return "--";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return "--";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const initials = String(leave.name || "NA")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const statusStyles = {
    Pending: "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning)]/25",
    Approved: "bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success)]/25",
    Rejected: "bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-[var(--color-danger)]/25",
    Cancelled: "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)]",
  };

  const statusStyle =
    statusStyles[leave.status] ||
    "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-[var(--color-border)]";

  const handleReject = () => {
    if (!remark.trim()) {
      alert("Please enter a reason for rejection.");
      return;
    }

    onDecision(leave, "Rejected", remark.trim());
  };

  const handleApprove = () => {
    onDecision(leave, "Approved", remark.trim());
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="my-auto flex max-h-[94vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        {/* Header */}
        <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/10 bg-[var(--color-primary)] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
              <ClipboardList size={21} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                Leave Management
              </p>
              <h2 className="text-lg font-bold text-white">
                Leave Request Details
              </h2>
              <p className="mt-1 text-xs text-white/65">
                Application #{leave.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close leave details"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-6">
          {/* Employee Information */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)] shadow-lg shadow-black/10">
                  {initials}
                </div>

                <div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    {leave.name}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-[var(--color-text-muted)]">
                    {leave.employeeId}
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                    <Building2 size={13} />
                    {leave.department || "Department not specified"}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${statusStyle}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {leave.status}
              </span>
            </div>
          </div>

          {/* Leave Information */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <CalendarCheck size={18} className="text-[var(--color-accent-dark)]" />
              <h4 className="text-sm font-bold text-[var(--color-text-primary)]">
                Leave Information
              </h4>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                  <FileText size={16} />
                  <p className="text-xs font-medium">Leave Type</p>
                </div>
                <p className="mt-3 text-sm font-bold text-[var(--color-text-primary)]">
                  {leave.leaveType}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                  <Clock3 size={16} />
                  <p className="text-xs font-medium">Total Duration</p>
                </div>
                <p className="mt-3 text-sm font-bold text-[var(--color-text-primary)]">
                  {leave.days} {leave.days === 1 ? "Day" : "Days"}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                  <CalendarDays size={16} />
                  <p className="text-xs font-medium">From Date</p>
                </div>
                <p className="mt-3 text-sm font-bold text-[var(--color-text-primary)]">
                  {formatDate(leave.fromDate)}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                  <CalendarDays size={16} />
                  <p className="text-xs font-medium">To Date</p>
                </div>
                <p className="mt-3 text-sm font-bold text-[var(--color-text-primary)]">
                  {formatDate(leave.toDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Application Information */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--color-text-muted)]">Applied On</p>
              <p className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatDate(leave.appliedOn)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
              <p className="text-xs font-medium text-[var(--color-text-muted)]">
                Application ID
              </p>
              <p className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">
                #{leave.id}
              </p>
            </div>
          </div>

          {/* Leave Reason */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <MessageSquareText size={17} className="text-[var(--color-accent-dark)]" />
              <h4 className="text-sm font-bold text-[var(--color-text-primary)]">
                Reason for Leave
              </h4>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
              <p className="text-sm leading-7 text-[var(--color-text-secondary)]">
                {leave.reason || "No reason provided."}
              </p>
            </div>
          </div>

          {/* Admin Remarks */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={17} className="text-[var(--color-accent-dark)]" />
              <h4 className="text-sm font-bold text-[var(--color-text-primary)]">
                Admin Remarks
              </h4>
            </div>

            {leave.status === "Pending" ? (
              <>
                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Enter approval or rejection remarks..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 text-sm text-[var(--color-text-primary)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                />

                <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                  A rejection remark is required before rejecting this request.
                </p>
              </>
            ) : (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                <p className="text-sm leading-6 text-[var(--color-text-secondary)]">
                  {leave.adminRemark || "No remarks provided."}
                </p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {leave.status === "Pending" ? (
            <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>

              <div className="flex flex-col gap-3 sm:flex-row">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(leave)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] px-5 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
                  >
                    <Pencil size={16} />
                    Edit Request
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReject}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-danger)]/25 px-5 py-3 text-sm font-semibold text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)]"
                >
                  <XCircle size={17} />
                  Reject Request
                </button>

                <button
                  type="button"
                  onClick={handleApprove}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg"
                >
                  <CheckCircle size={17} />
                  Approve Leave
                </button>
              </div>
            </div>
          ) : (
            <div className="border-t border-[var(--color-border)] pt-5">
              <button
                onClick={onClose}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition-all duration-200 hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] active:scale-[0.99]"
              >
                Close Details
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LeaveDetailsModal;
