import { useState } from "react";
import { CalendarDays, CheckCircle2, Clock3, Send, ShieldCheck, X } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import LeaveBalancePanel from "../components/leaves/LeaveBalancePanel";

const formatDate = (value, options = { day: "numeric", month: "short", year: "numeric" }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options) : "Not set";

export default function EmployeeLeavePage() {
  const {
    employees,
    leaves,
    setLeaves,
    addNotification,
    user,
    activeEmployeeId,
    leavePolicy,
    leaveBalanceAdjustments,
  } = useWorkspace();
  const employee = activeEmployeeId && employees.find((item) => item.employeeId === activeEmployeeId);
  const [form, setForm] = useState({ leaveType: "Casual Leave", fromDate: "", toDate: "", reason: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  if (!employee) return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee account is connected yet.</section>;
  const ownLeaves = leaves.filter((leave) => leave.employeeId === employee.employeeId).sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
  const pendingCount = ownLeaves.filter((leave) => leave.status === "Pending").length;
  const approvedCount = ownLeaves.filter((leave) => leave.status === "Approved").length;

  const submit = (event) => {
    event.preventDefault(); setMessage(""); setError("");
    if (!form.fromDate || !form.toDate || form.toDate < form.fromDate) { setError("Choose valid dates. The end date must be on or after the start date."); return; }
    if (ownLeaves.some((leave) => ["Pending", "Approved"].includes(leave.status) && leave.fromDate <= form.toDate && leave.toDate >= form.fromDate)) { setError("These dates overlap an existing pending or approved request."); return; }
    const days = Math.round((new Date(`${form.toDate}T00:00:00`) - new Date(`${form.fromDate}T00:00:00`)) / 86400000) + 1;
    setLeaves((current) => [{ id: `LEAVE-${employee.employeeId}-${Date.now()}`, employeeId: employee.employeeId, name: employee.name, department: employee.department, leaveType: form.leaveType, fromDate: form.fromDate, toDate: form.toDate, days, reason: form.reason.trim(), appliedOn: new Date().toISOString().slice(0, 10), status: "Pending", adminRemark: "" }, ...current]);
    addNotification(employee.employeeId, "Leave request submitted", `${form.leaveType} for ${formatDate(form.fromDate)} to ${formatDate(form.toDate)} is pending review.`, "info");
    setForm({ leaveType: "Casual Leave", fromDate: "", toDate: "", reason: "" });
    setMessage("Your request has been sent for review.");
  };

  const cancel = (leaveId) => {
    const leave = ownLeaves.find((item) => item.id === leaveId && item.status === "Pending");
    if (!leave) return;
    setLeaves((current) => current.map((item) => item.id === leaveId && item.employeeId === employee.employeeId && item.status === "Pending" ? { ...item, status: "Cancelled", cancelledOn: new Date().toISOString().slice(0, 10) } : item));
    addNotification(employee.employeeId, "Leave request cancelled", `${leave.leaveType} for ${formatDate(leave.fromDate)} was cancelled.`, "info");
  };

  const stats = [
    { label: "Total requests", value: ownLeaves.length, detail: "All leave applications", icon: CalendarDays, tone: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]" },
    { label: "Pending review", value: pendingCount, detail: "Awaiting a decision", icon: Clock3, tone: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" },
    { label: "Approved", value: approvedCount, detail: "Approved requests", icon: CheckCircle2, tone: "bg-[var(--color-success-bg)] text-[var(--color-success)]" },
  ];

  return <div className="space-y-7">
    <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8"><div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" /><div className="pointer-events-none absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-[var(--color-accent-soft)]/60 blur-3xl" /><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="mb-3 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-dark)]" /><span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent-dark)]">{user.role.name} Workspace</span></div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Leave Request</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">Apply for time off and follow each request through review.</p></div><div className="flex w-fit items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3"><ShieldCheck size={20} className="text-[var(--color-accent-dark)]" /><div><p className="text-[10px] text-[var(--color-text-muted)]">Pending review</p><p className="mt-0.5 text-sm font-bold text-[var(--color-text-primary)]">{pendingCount} request{pendingCount === 1 ? "" : "s"}</p></div></div></div></section>

    <LeaveBalancePanel
      employee={employee}
      leaves={ownLeaves}
      leavePolicy={leavePolicy}
      adjustments={leaveBalanceAdjustments}
    />

    <section className="grid gap-3 sm:grid-cols-3">{stats.map((stat) => { const Icon = stat.icon; return <article key={stat.label} className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-[var(--color-text-secondary)]">{stat.label}</p><p className="mt-2 text-xl font-bold tracking-tight text-[var(--color-text-primary)]">{stat.value}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{stat.detail}</p></div><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}><Icon size={18} /></span></div></article>; })}</section>

    <div className="grid items-start gap-4 xl:grid-cols-5">
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm xl:col-span-2"><div className="border-b border-[var(--color-border)] p-4 sm:p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]"><CalendarDays size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Request time off</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Your manager or HR will review this request.</p></div></div></div><div className="p-4 sm:p-5">{error && <p role="alert" className="mb-3 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger)]">{error}</p>}{message && <p role="status" className="mb-3 rounded-lg bg-[var(--color-success-bg)] px-3 py-2 text-xs text-[var(--color-success)]">{message}</p>}<form onSubmit={submit} className="space-y-3"><label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">Leave type<select value={form.leaveType} onChange={(event) => setForm((current) => ({ ...current, leaveType: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/10"><option>Casual Leave</option><option>Sick Leave</option><option>Earned Leave</option><option>Unpaid Leave</option></select></label><label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">From date<input required type="date" value={form.fromDate} onChange={(event) => setForm((current) => ({ ...current, fromDate: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/10" /></label><label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">To date<input required type="date" min={form.fromDate || undefined} value={form.toDate} onChange={(event) => setForm((current) => ({ ...current, toDate: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/10" /></label><label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">Reason<input required maxLength={240} value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} placeholder="Briefly explain your request" className="mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/10" /></label><button className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-[var(--color-accent)] shadow-sm transition hover:bg-[var(--color-primary-hover)]"><Send size={13} />Submit leave request</button></form></div></section>

      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm xl:col-span-3"><div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5"><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">My request history</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{ownLeaves.length} request{ownLeaves.length === 1 ? "" : "s"} on record</p></div><span className="rounded-full bg-[var(--color-surface-secondary)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--color-text-secondary)]">Latest first</span></div><div className="grid max-h-[650px] grid-cols-1 gap-3 overflow-y-auto p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">{ownLeaves.length ? ownLeaves.map((leave) => { const statusTone = leave.status === "Approved" ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : leave.status === "Rejected" ? "bg-[var(--color-danger-bg)] text-[var(--color-danger)]" : leave.status === "Pending" ? "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" : "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"; return <article key={leave.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3.5 transition hover:border-[var(--color-border-hover)]"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-xs font-bold text-[var(--color-text-primary)]">{leave.leaveType}</h3><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${statusTone}`}>{leave.status}</span></div><p className="mt-2 text-[10px] font-medium text-[var(--color-text-secondary)]">{formatDate(leave.fromDate)} - {formatDate(leave.toDate)} <span className="text-[var(--color-text-muted)]">· {leave.days} {leave.days === 1 ? "day" : "days"}</span></p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Requested {formatDate(leave.appliedOn)}</p></div>{leave.status === "Pending" && <button type="button" onClick={() => cancel(leave.id)} aria-label={`Cancel ${leave.leaveType} request`} className="flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)]"><X size={12} />Cancel</button>}</div>{leave.reason && <div className="mt-3 rounded-lg bg-[var(--color-surface)] px-3 py-2.5"><p className="text-[9px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">Reason</p><p className="mt-1 text-[11px] leading-4 text-[var(--color-text-secondary)]">{leave.reason}</p></div>}{leave.adminRemark && <p className="mt-2 rounded-lg bg-[var(--color-info-bg)] px-3 py-2 text-[10px] text-[var(--color-info)]">HR note: {leave.adminRemark}</p>}</article>; }) : <div className="col-span-full rounded-xl bg-[var(--color-surface-secondary)] px-3 py-10 text-center"><CalendarDays size={23} className="mx-auto text-[var(--color-text-light)]" /><p className="mt-2 text-xs font-semibold text-[var(--color-text-secondary)]">No leave requests yet.</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Submit a request with the form to see it here.</p></div>}</div></section>
    </div>
  </div>;
}
