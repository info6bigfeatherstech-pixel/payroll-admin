import { useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  CalendarDays,
  RotateCcw,
  ClipboardList,
  CalendarCheck,
  Clock3,
  ShieldCheck,
  ArrowUpRight,
  X,
  UserRound,
  Building2,
  CalendarRange,
  FileText,
  Send,
  Settings2,
} from "lucide-react";

import { leaveData, leaveTypes } from "../data/leaveData";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

import LeaveStats from "../components/leaves/LeaveStats";
import LeaveTable from "../components/leaves/LeaveTable";
import LeaveDetailsModal from "../components/leaves/LeaveDetailsModal";
import LeaveBalancePanel from "../components/leaves/LeaveBalancePanel";
import EditLeaveRequestModal from "../components/leaves/EditLeaveRequestModal";
import LeaveBalanceAdjustmentModal from "../components/leaves/LeaveBalanceAdjustmentModal";
import LeavePolicyModal from "../components/leaves/LeavePolicyModal";

function LeaveManagement() {
  const {
    role,
    employees,
    leaves,
    setLeaves,
    addNotification,
    leavePolicy,
    setLeavePolicy,
    leaveBalanceAdjustments,
    setLeaveBalanceAdjustments,
  } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.LEAVES_CREATE);
  const canEditRequests = hasPermission(role, PERMISSIONS.LEAVES_EDIT);
  const canAdjustBalance = hasPermission(role, PERMISSIONS.LEAVES_BALANCE_ADJUST);
  const canManagePolicy = hasPermission(role, PERMISSIONS.LEAVES_POLICY_MANAGE);
  const canReset = role === ROLES.SUPER_ADMIN;
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLeave, setEditingLeave] = useState(null);
  const [adjustingEmployee, setAdjustingEmployee] = useState(null);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const activeLeaveTypes = leavePolicy.leaveTypes?.length ? leavePolicy.leaveTypes : leaveTypes;

  const pendingCount = leaves.filter(
    (leave) => leave.status === "Pending"
  ).length;

  const approvedCount = leaves.filter(
    (leave) => leave.status === "Approved"
  ).length;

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

    if (leave.employeeId) {
      const fromDate = new Date(`${leave.fromDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      addNotification(leave.employeeId, `Leave request ${status.toLowerCase()}`, `${leave.leaveType} starting ${fromDate} was ${status.toLowerCase()}.${remark ? ` HR note: ${remark}` : ""}`, status === "Approved" ? "success" : "warning");
    }

    setSelectedLeave(null);
  };

  const handleEditLeave = (leave) => {
    setSelectedLeave(null);
    setEditingLeave(leave);
  };

  const handleUpdateLeave = (updatedLeave) => {
    setLeaves((current) => current.map((item) => item.id === updatedLeave.id ? updatedLeave : item));
    addNotification(updatedLeave.employeeId, "Leave request updated", `${updatedLeave.leaveType} request details were updated by HR.`, "info");
    setEditingLeave(null);
  };

  const handleBalanceAdjustment = (adjustment) => {
    setLeaveBalanceAdjustments((current) => [adjustment, ...current]);
    addNotification(adjustment.employeeId, "Leave balance adjusted", `${Math.abs(adjustment.days)} day${Math.abs(adjustment.days) === 1 ? "" : "s"} ${adjustment.days > 0 ? "added to" : "deducted from"} your balance for ${adjustment.period}. Reason: ${adjustment.reason}`, "info");
    setAdjustingEmployee(null);
  };

  const handleSavePolicy = (policy) => {
    setLeavePolicy(policy);
    setShowPolicyModal(false);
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
    setShowAddModal(false);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50";

  const labelClass = "block text-sm font-semibold text-slate-600";

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />
        <div className="absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-100/50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Leave Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage employee leave applications, track requests, and
              maintain a smooth approval process.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {canReset && <button
              onClick={resetDemo}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Reset Demo
            </button>}

            {canManagePolicy && <button
              type="button"
              onClick={() => setShowPolicyModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Settings2 size={16} />
              Manage Leave Policy
            </button>}

            {canCreate && <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-primary-dark hover:shadow-xl"
            >
              <Plus size={18} />
              Apply Leave
            </button>}
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
              <ClipboardList size={19} />
            </div>
            <ArrowUpRight size={18} className="text-slate-300" />
          </div>
          <p className="mt-4 text-[13px] font-medium text-[var(--color-text-secondary)]">
            Total Leave Requests
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">
            {leaves.length}
          </h3>
          <p className="mt-1.5 text-[11px] text-[var(--color-text-muted)]">
            All submitted applications
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
              <Clock3 size={19} />
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              Awaiting
            </span>
          </div>
          <p className="mt-4 text-[13px] font-medium text-[var(--color-text-secondary)]">
            Pending Approval
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">
            {pendingCount}
          </h3>
          <p className="mt-1.5 text-[11px] text-[var(--color-text-muted)]">
            Requests requiring attention
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success)]">
              <ShieldCheck size={19} />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Approved
            </span>
          </div>
          <p className="mt-4 text-[13px] font-medium text-[var(--color-text-secondary)]">
            Approved Requests
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">
            {approvedCount}
          </h3>
          <p className="mt-1.5 text-[11px] text-[var(--color-text-muted)]">
            Successfully approved leaves
          </p>
        </div>

      </div>

      {/* Leave Statistics */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <CalendarDays size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Leave Overview
            </h2>
            <p className="text-xs text-slate-400">
              Summary of employee leave activity
            </p>
          </div>
        </div>

        <LeaveStats leaves={leaves} />
      </section>

      <LeaveBalancePanel
        employees={employees}
        leaves={leaves}
        leavePolicy={leavePolicy}
        adjustments={leaveBalanceAdjustments}
        canAdjust={canAdjustBalance}
        onAdjust={(employee, period) => setAdjustingEmployee({ employee, period })}
      />

      {/* Leave Requests */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CalendarCheck size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Employee Leave Requests
              </h2>
              <p className="text-xs text-slate-400">
                Review and manage employee applications
              </p>
            </div>
          </div>

          <span className="w-fit rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
            {leaves.length} Total Records
          </span>
        </div>

        <LeaveTable
          leaves={leaves}
          onView={setSelectedLeave}
          onDecision={handleDecision}
          leaveTypes={activeLeaveTypes}
        />
      </section>

      {/* Leave Details Modal */}
      {selectedLeave && (
        createPortal(<LeaveDetailsModal
          leave={selectedLeave}
          onClose={() => setSelectedLeave(null)}
          onDecision={handleDecision}
          canEdit={canEditRequests && selectedLeave.status === "Pending"}
          onEdit={handleEditLeave}
        />, document.body)
      )}

      {editingLeave && createPortal(
        <EditLeaveRequestModal
          leave={editingLeave}
          leaves={leaves}
          leaveTypes={activeLeaveTypes}
          onClose={() => setEditingLeave(null)}
          onSave={handleUpdateLeave}
        />,
        document.body,
      )}

      {adjustingEmployee && createPortal(
        <LeaveBalanceAdjustmentModal
          employee={adjustingEmployee.employee}
          period={adjustingEmployee.period}
          nextAdjustmentNumber={leaveBalanceAdjustments.length}
          onClose={() => setAdjustingEmployee(null)}
          onSave={handleBalanceAdjustment}
        />,
        document.body,
      )}

      {showPolicyModal && createPortal(
        <LeavePolicyModal
          policy={leavePolicy}
          onClose={() => setShowPolicyModal(false)}
          onSave={handleSavePolicy}
        />,
        document.body,
      )}

      {/* Apply Leave Modal */}
      {canCreate && showAddModal && (
        createPortal(<div
          className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/50 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <CalendarRange size={21} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Apply Employee Leave
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Submit a leave request on behalf of an employee.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddLeave} className="space-y-6 p-6">

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <UserRound size={17} className="text-blue-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Employee Information
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <label className={labelClass}>
                    Employee ID *
                    <input
                      name="employeeId"
                      required
                      placeholder="EMP011"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Employee Name *
                    <input
                      name="name"
                      required
                      placeholder="Employee name"
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    Department *
                    <div className="relative">
                      <Building2
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        name="department"
                        required
                        placeholder="Department"
                        className={`${inputClass} pl-11`}
                      />
                    </div>
                  </label>

                  <label className={labelClass}>
                    Leave Type *
                    <select
                      name="leaveType"
                      required
                      defaultValue=""
                      className={inputClass}
                    >
                      <option value="" disabled>
                        Select leave type
                      </option>
                      {activeLeaveTypes.map((type) => <option key={type}>{type}</option>)}
                    </select>
                  </label>

                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <div className="mb-4 flex items-center gap-2">
                  <CalendarDays size={17} className="text-blue-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Leave Duration
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    From Date *
                    <input
                      type="date"
                      name="fromDate"
                      required
                      className={inputClass}
                    />
                  </label>

                  <label className={labelClass}>
                    To Date *
                    <input
                      type="date"
                      name="toDate"
                      required
                      className={inputClass}
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <div className="mb-4 flex items-center gap-2">
                  <FileText size={17} className="text-blue-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Reason for Leave
                  </h4>
                </div>

                <label className={labelClass}>
                  Reason *
                  <textarea
                    name="reason"
                    required
                    rows={4}
                    placeholder="Explain why the employee needs leave..."
                    className={`${inputClass} resize-none`}
                  />
                </label>
              </div>

              {/* Footer */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/10 transition hover:bg-primary-dark"
                >
                  <Send size={16} />
                  Submit Leave Request
                </button>
              </div>

            </form>
          </div>
        </div>, document.body)
      )}

    </div>
  );
}

export default LeaveManagement;
