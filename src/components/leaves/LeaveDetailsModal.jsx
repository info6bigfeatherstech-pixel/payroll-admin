import { useState } from "react";
import { X, CalendarDays, User, FileText } from "lucide-react";

function LeaveDetailsModal({ leave, onClose, onDecision }) {
  const [remark, setRemark] = useState("");

  if (!leave) return null;

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Leave Request Details
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Application #{leave.id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {leave.name.split(" ").map((p) => p[0]).join("")}
            </div>

            <div>
              <h3 className="font-semibold text-slate-800">
                {leave.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {leave.employeeId} · {leave.department}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Leave Type</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {leave.leaveType}
              </p>
            </div>

            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-400">Duration</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {leave.days} Days
              </p>
            </div>

            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-400">From Date</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {formatDate(leave.fromDate)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-100 p-3">
              <p className="text-xs text-slate-400">To Date</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {formatDate(leave.toDate)}
              </p>
            </div>

          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Reason for Leave
            </p>
            <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
              {leave.reason}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Admin Remark
            </p>

            {leave.status === "Pending" ? (
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="Enter approval or rejection remark..."
                rows={3}
                className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-primary"
              />
            ) : (
              <p className="mt-2 text-sm text-slate-600">
                {leave.adminRemark || "No remarks provided."}
              </p>
            )}
          </div>

          {leave.status === "Pending" ? (
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

              <button
                onClick={() => {
                  if (!remark.trim()) {
                    alert("Please enter a reason for rejection.");
                    return;
                  }
                  onDecision(leave, "Rejected", remark);
                }}
                className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Reject
              </button>

              <button
                onClick={() => onDecision(leave, "Approved", remark)}
                className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                Approve Leave
              </button>

            </div>
          ) : (
            <div className="border-t border-slate-100 pt-4">
              <button
                onClick={onClose}
                className="w-full rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default LeaveDetailsModal;