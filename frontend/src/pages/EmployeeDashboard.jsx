import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  Clock3,
  Send,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import SelfAttendanceCard from "../components/employee/SelfAttendanceCard";
import EmployeePayslips from "../components/employee/EmployeePayslips";
import AttendanceCorrectionCard from "../components/employee/AttendanceCorrectionCard";
import EmployeeEndOfDayReport from "../components/employee/EmployeeEndOfDayReport";

const taskStatusStyles = {
  Pending: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  "In Progress": "bg-[var(--color-info-bg)] text-[var(--color-info)]",
  Completed: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
};

const attendanceStatusStyles = {
  Present: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  Late: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  Absent: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  "On Leave": "bg-[var(--color-info-bg)] text-[var(--color-info)]",
};

function formatDate(value, options = { day: "numeric", month: "short" }) {
  if (!value) return "Not set";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", options);
}

function EmployeeDashboard() {
  const { employees, attendance, tasks, setTasks, leaves, addNotification, activeEmployeeId } = useWorkspace();
  const [commentDrafts, setCommentDrafts] = useState({});
  const employee = employees.find((item) => item.employeeId === activeEmployeeId) || employees[0];

  if (!employee) {
    return <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee account is connected yet.</div>;
  }

  const employeeAttendance = attendance
    .filter((record) => record.employeeId === employee.employeeId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const employeeTasks = tasks.filter((task) =>
    task.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) ||
    (!task.assignedEmployees?.length && task.employeeId === employee.employeeId)
  );
  const employeeLeaves = leaves
    .filter((leave) => leave.employeeId === employee.employeeId)
    .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
  const pendingLeaves = employeeLeaves.filter((leave) => leave.status === "Pending").length;
  const openTasks = employeeTasks.filter((task) => task.status !== "Completed").length;
  const latestAttendance = employeeAttendance[0];
  const initials = employee.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const updateTaskStatus = (taskId, status) => {
    const progress = status === "Completed" ? 100 : status === "In Progress" ? 50 : 0;
    setTasks((current) => current.map((task) => {
      const isAssigned = task.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!task.assignedEmployees?.length && task.employeeId === employee.employeeId);
      if (task.id !== taskId || !isAssigned) return task;
      return { ...task, status, progress, activity: [...(task.activity || []), { id: Date.now(), message: `Status updated to ${status}`, date: new Date().toISOString().slice(0, 10) }] };
    }));
    const task = employeeTasks.find((item) => item.id === taskId);
    if (task) addNotification(employee.employeeId, "Task updated", `${task.title} is now marked ${status}.`, "info");
  };

  const addTaskComment = (taskId) => {
    const text = (commentDrafts[taskId] || "").trim();
    if (!text) return;
    setTasks((current) => current.map((task) => {
      const isAssigned = task.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!task.assignedEmployees?.length && task.employeeId === employee.employeeId);
      if (task.id !== taskId || !isAssigned) return task;
      return { ...task, comments: [...(task.comments || []), { id: Date.now(), author: employee.name, text, date: new Date().toISOString().slice(0, 10) }] };
    }));
    setCommentDrafts((current) => ({ ...current, [taskId]: "" }));
    const task = employeeTasks.find((item) => item.id === taskId);
    if (task) addNotification(employee.employeeId, "Task progress shared", `Your update on ${task.title} was added.`, "success");
  };

  const stats = [
    { label: "Latest attendance", value: latestAttendance?.status || "No record", detail: latestAttendance ? formatDate(latestAttendance.date, { day: "numeric", month: "long", year: "numeric" }) : "No attendance recorded yet", icon: CalendarCheck, tone: attendanceStatusStyles[latestAttendance?.status] || "bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]" },
    { label: "Open tasks", value: openTasks, detail: `${employeeTasks.length} assigned in total`, icon: ClipboardList, tone: "bg-[var(--color-info-bg)] text-[var(--color-info)]" },
    { label: "Pending leave", value: pendingLeaves, detail: `${employeeLeaves.length} requests in history`, icon: CalendarDays, tone: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]" },
  ];

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-[var(--color-accent)]/10" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)] shadow-sm">{initials}</div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent-dark)]">My workspace</p>
              <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Hello, {employee.name.split(" ")[0]}</h1>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">{employee.designation} · {employee.department} · {employee.employeeId}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-3.5 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]"><CalendarDays size={15} className="text-[var(--color-accent-dark)]" />{today}</div>
        </div>
      </section>

      <SelfAttendanceCard employee={employee} />
      <EmployeeEndOfDayReport key={`eod-${employee.employeeId}`} employee={employee} />

      <section className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return <article key={stat.label} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold text-[var(--color-text-secondary)]">{stat.label}</p><span className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}><Icon size={17} /></span></div>
            <p className="mt-3 text-xl font-bold text-[var(--color-text-primary)]">{stat.value}</p>
            <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">{stat.detail}</p>
          </article>;
        })}
      </section>

      <section className="grid items-start gap-4 xl:grid-cols-2">
        <article className="flex min-h-0 flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:h-[420px]">
          <div className="mb-4 flex shrink-0 items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><ClipboardList size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">My tasks</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Work assigned to you</p></div></div>
          {employeeTasks.length ? <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
            {employeeTasks.map((task) => <div key={task.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0"><p className="text-xs font-semibold text-[var(--color-text-primary)]">{task.title}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">Due {formatDate(task.dueDate)} · {task.priority || "Standard"} priority</p></div>
                <select aria-label={`Update status for ${task.title}`} value={task.status} onChange={(event) => updateTaskStatus(task.id, event.target.value)} className={`rounded-full border-0 px-2.5 py-1.5 text-[10px] font-bold outline-none ${taskStatusStyles[task.status] || "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"}`}>
                  <option value="Pending">To Do</option><option value="In Progress">In Progress</option><option value="Completed">Completed</option>
                </select>
              </div>
              {task.description && <p className="mt-2 text-[11px] leading-5 text-[var(--color-text-secondary)]">{task.description}</p>}
              {task.comments?.length > 0 && <div className="mt-3 space-y-2">{task.comments.slice(-2).map((comment) => <div key={comment.id} className="rounded-lg bg-[var(--color-surface)] px-2.5 py-2"><p className="text-[10px] font-semibold text-[var(--color-text-secondary)]">{comment.author} <span className="font-normal text-[var(--color-text-muted)]">· {formatDate(comment.date)}</span></p><p className="mt-1 text-[11px] text-[var(--color-text-primary)]">{comment.text}</p></div>)}</div>}
              <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); addTaskComment(task.id); }}><input value={commentDrafts[task.id] || ""} onChange={(event) => setCommentDrafts((current) => ({ ...current, [task.id]: event.target.value }))} placeholder="Add a progress update…" aria-label={`Comment on ${task.title}`} className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[11px] text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]" /><button type="submit" disabled={!(commentDrafts[task.id] || "").trim()} aria-label="Add task comment" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary)] text-white disabled:opacity-40"><Send size={14} /></button></form>
            </div>)}
          </div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">No tasks are assigned to you yet.</p>}
        </article>

        <article className="flex min-h-0 flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:h-[420px]">
          <div className="mb-4 flex shrink-0 items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-success-bg)] text-[var(--color-success)]"><Clock3 size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Recent attendance</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Your latest recorded days</p></div></div>
          {employeeAttendance.length ? <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {employeeAttendance.slice(0, 5).map((record) => <div key={record.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5">
              <div className="min-w-0"><p className="text-xs font-semibold text-[var(--color-text-primary)]">{formatDate(record.date, { day: "numeric", month: "long", year: "numeric" })}</p><p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{record.checkIn && record.checkIn !== "--" ? `Check in ${record.checkIn}` : "No check-in time recorded"}</p></div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${attendanceStatusStyles[record.status] || "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"}`}>{record.status}</span>
            </div>)}
          </div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">No attendance history is available yet.</p>}
        </article>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-5">
      <div className="lg:col-span-3"><EmployeePayslips employee={employee} /></div>
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 lg:col-span-2">
        <div className="mb-4 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-warning-bg)] text-[var(--color-warning)]"><CalendarDays size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Leave overview</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Recent request status</p></div></div>
        {employeeLeaves.length ? <div className="space-y-2">
          {employeeLeaves.slice(0, 3).map((leave) => <div key={leave.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-[var(--color-text-primary)]">{leave.leaveType}</p><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${leave.status === "Approved" ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : leave.status === "Rejected" ? "bg-[var(--color-danger-bg)] text-[var(--color-danger)]" : "bg-[var(--color-surface)] text-[var(--color-text-secondary)]"}`}>{leave.status}</span></div>
            <p className="mt-2 text-[10px] text-[var(--color-text-muted)]">{formatDate(leave.fromDate)} - {formatDate(leave.toDate)} · {leave.days} {leave.days === 1 ? "day" : "days"}</p>
          </div>)}
        </div> : <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">No leave requests yet.</p>}
        <NavLink to="/employee/leave-request" className="mt-3 inline-flex rounded-lg px-2.5 py-2 text-[10px] font-bold text-[var(--color-accent-dark)] hover:bg-[var(--color-accent-light)]">Manage leave requests</NavLink>
      </section>
      </div>
      <AttendanceCorrectionCard key={`corrections-${employee.employeeId}`} employee={employee} />
    </div>
  );
}

export default EmployeeDashboard;
