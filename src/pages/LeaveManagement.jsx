import { useState } from "react";
import { Plus, CalendarDays, RotateCcw } from "lucide-react";

import { leaveData } from "../data/leaveData";

import LeaveStats from "../components/leaves/LeaveStats";
import LeaveTable from "../components/leaves/LeaveTable";
import LeaveDetailsModal from "../components/leaves/LeaveDetailsModal";

function LeaveManagement() {
  const [leaves, setLeaves] = useState(leaveData);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const handleDecision = (leave, status, remark = "") => {
    setLeaves((prev) =>
      prev.map((item) =>
        item.id === leave.id
          ? {
              ...item,
              status,
              adminRemark: remark,
            }
          : item
      )
    );

    setSelectedLeave(null);
  };

  const handleAddLeave = (e) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const employeeId = form.get("employeeId");
    const name = form.get("name");
    const department = form.get("department");
    const leaveType = form.get("leaveType");
    const fromDate = form.get("fromDate");
    const toDate = form.get("toDate");
    const reason = form.get("reason");

    if (toDate < fromDate) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    const days =
      Math.round(
        (new Date(`${toDate}T00:00:00`) -
          new Date(`${fromDate}T00:00:00`)) /
          86400000
      ) + 1;

    setLeaves((prev) => [
      {
        id: Date.now(),
        employeeId,
        name,
        department,
        leaveType,
        fromDate,
        toDate,
        days,
        reason,
        appliedOn: new Date().toISOString().slice(0, 10),
        status: "Pending",
        adminRemark: "",
      },
      ...prev,
    ]);

    setShowAddModal(false);
  };

  const resetDemo = () => {
    setLeaves(leaveData);
    setSelectedLeave(null);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Leave Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage employee leave requests and approvals.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={resetDemo}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset Demo
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Plus size={18} />
            Apply Leave
          </button>

        </div>
      </div>

      {/* Statistics */}
      <LeaveStats leaves={leaves} />

      {/* Leave Table */}
      <LeaveTable
        leaves={leaves}
        onView={setSelectedLeave}
        onDecision={handleDecision}
      />

      {/* Details Modal */}
      {selectedLeave && (
        <LeaveDetailsModal
          leave={selectedLeave}
          onClose={() => setSelectedLeave(null)}
          onDecision={handleDecision}
        />
      )}

      {/* Add Leave Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  Apply Employee Leave
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Submit a leave request on behalf of an employee.
                </p>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddLeave} className="space-y-4 p-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <label className="text-sm font-medium text-slate-600">
                  Employee ID *
                  <input
                    name="employeeId"
                    required
                    placeholder="EMP011"
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </label>

                <label className="text-sm font-medium text-slate-600">
                  Employee Name *
                  <input
                    name="name"
                    required
                    placeholder="Employee name"
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </label>

                <label className="text-sm font-medium text-slate-600">
                  Department *
                  <input
                    name="department"
                    required
                    placeholder="Department"
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </label>

                <label className="text-sm font-medium text-slate-600">
                  Leave Type *
                  <select
                    name="leaveType"
                    required
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="">Select leave type</option>
                    <option>Casual Leave</option>
                    <option>Sick Leave</option>
                    <option>Earned Leave</option>
                    <option>Unpaid Leave</option>
                  </select>
                </label>

                <label className="text-sm font-medium text-slate-600">
                  From Date *
                  <input
                    type="date"
                    name="fromDate"
                    required
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </label>

                <label className="text-sm font-medium text-slate-600">
                  To Date *
                  <input
                    type="date"
                    name="toDate"
                    required
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </label>

              </div>

              <label className="block text-sm font-medium text-slate-600">
                Reason *
                <textarea
                  name="reason"
                  required
                  rows={3}
                  placeholder="Enter reason for leave..."
                  className="mt-2 w-full rounded-lg border border-slate-200 p-3 text-sm"
                />
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
                >
                  Submit Request
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default LeaveManagement;