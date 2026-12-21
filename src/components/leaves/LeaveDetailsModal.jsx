import { useState } from "react";
import {
  X,
  CalendarDays,
  UserRound,
  FileText,
  Building2,
  Clock3,
  CheckCircle,
  XCircle,
  ShieldCheck,
  CalendarCheck,
  ClipboardList,
  MessageSquareText,
} from "lucide-react";

function LeaveDetailsModal({ leave, onClose, onDecision }) {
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
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };

  const statusStyle =
    statusStyles[leave.status] ||
    "bg-slate-100 text-slate-600 border-slate-200";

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
      className="fixed left-0 top-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xl sm:p-5"
      onClick={onClose}
    >
      <div
        className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/50 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Leave Request Details
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Application #{leave.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Employee Information */}
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/50 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20">
                  {initials}
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-800">
                    {leave.name}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {leave.employeeId}
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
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
              <CalendarCheck size={18} className="text-blue-600" />
              <h4 className="text-sm font-bold text-slate-800">
                Leave Information
              </h4>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <FileText size={16} />
                  <p className="text-xs font-medium">Leave Type</p>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {leave.leaveType}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock3 size={16} />
                  <p className="text-xs font-medium">Total Duration</p>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {leave.days} {leave.days === 1 ? "Day" : "Days"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <CalendarDays size={16} />
                  <p className="text-xs font-medium">From Date</p>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {formatDate(leave.fromDate)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <CalendarDays size={16} />
                  <p className="text-xs font-medium">To Date</p>
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  {formatDate(leave.toDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Application Information */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-400">Applied On</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {formatDate(leave.appliedOn)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-400">
                Application ID
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                #{leave.id}
              </p>
            </div>
          </div>

          {/* Leave Reason */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <MessageSquareText size={17} className="text-blue-600" />
              <h4 className="text-sm font-bold text-slate-800">
                Reason for Leave
              </h4>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm leading-7 text-slate-600">
                {leave.reason || "No reason provided."}
              </p>
            </div>
          </div>

          {/* Admin Remarks */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck size={17} className="text-blue-600" />
              <h4 className="text-sm font-bold text-slate-800">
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
                  className="w-full resize-none rounded-xl border border-slate-200 p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />

                <p className="mt-2 text-xs text-slate-400">
                  A rejection remark is required before rejecting this request.
                </p>
              </>
            ) : (
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-sm leading-6 text-slate-600">
                  {leave.adminRemark || "No remarks provided."}
                </p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {leave.status === "Pending" ? (
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
              <button
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={handleReject}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <XCircle size={17} />
                  Reject Request
                </button>

                <button
                  onClick={handleApprove}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/10 transition hover:bg-emerald-700"
                >
                  <CheckCircle size={17} />
                  Approve Leave
                </button>
              </div>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-5">
              <button
                onClick={onClose}
                className="w-full rounded-xl border border-blue-100 bg-blue-50 py-3 text-sm font-semibold text-blue-600 transition-all duration-200 hover:border-blue-200 hover:bg-blue-100 hover:text-blue-700 active:scale-[0.99]"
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
