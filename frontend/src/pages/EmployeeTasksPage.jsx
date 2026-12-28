import { useState } from "react";
import { createPortal } from "react-dom";
import { ClipboardList, Filter, LayoutGrid, List, Search, X } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import TaskStats from "../components/tasks/TaskStats";
import TaskBoard from "../components/tasks/TaskBoard";
import TaskTable from "../components/tasks/TaskTable";
import TaskViewModal from "../components/tasks/TaskViewModal";

export default function EmployeeTasksPage() {
  const { employees, tasks, setTasks, addNotification, activeEmployeeId, user } = useWorkspace();
  const employee = activeEmployeeId && employees.find((item) => item.employeeId === activeEmployeeId);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [viewMode, setViewMode] = useState("board");
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const employeeTasks = employee ? tasks.filter((task) => task.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!task.assignedEmployees?.length && task.employeeId === employee.employeeId)) : [];
  const selectedTask = employeeTasks.find((task) => task.id === selectedTaskId);
  const inputClass = "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15";

  if (!employee) return <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee account is connected yet.</div>;

  const handleStatusChange = (taskId, status) => {
    const task = employeeTasks.find((item) => item.id === taskId);
    if (!task) return;
    const progress = status === "Completed" ? 100 : status === "In Progress" ? 50 : 0;
    setTasks((current) => current.map((item) => {
      const isAssigned = item.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!item.assignedEmployees?.length && item.employeeId === employee.employeeId);
      return item.id === taskId && isAssigned ? { ...item, status, progress, activity: [...(item.activity || []), { id: Date.now(), message: `Status updated to ${status}`, date: new Date().toISOString().slice(0, 10) }] } : item;
    }));
    addNotification(employee.employeeId, "Task updated", `${task.title} is now marked ${status}.`, "info");
  };

  const handleChecklistToggle = (taskId, checklistItemId) => {
    const task = employeeTasks.find((item) => item.id === taskId);
    const checklistItem = task?.checklist?.find((item) => item.id === checklistItemId);
    if (!task || !checklistItem) return;

    setTasks((current) => current.map((item) => {
      const isAssigned = item.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!item.assignedEmployees?.length && item.employeeId === employee.employeeId);
      if (item.id !== taskId || !isAssigned) return item;

      return {
        ...item,
        checklist: (item.checklist || []).map((checklistEntry) => checklistEntry.id === checklistItemId
          ? { ...checklistEntry, completed: !checklistEntry.completed }
          : checklistEntry),
        activity: [
          ...(item.activity || []),
          {
            id: Date.now(),
            message: `Checklist item ${checklistItem.completed ? "reopened" : "completed"}: ${checklistItem.title}`,
            date: new Date().toISOString().slice(0, 10),
          },
        ],
      };
    }));
  };

  const handleAddComment = (text) => {
    if (!selectedTask || !text.trim()) return;
    setTasks((current) => current.map((item) => {
      const isAssigned = item.assignedEmployees?.some((assignee) => assignee.id === employee.employeeId) || (!item.assignedEmployees?.length && item.employeeId === employee.employeeId);
      return item.id === selectedTask.id && isAssigned ? { ...item, comments: [...(item.comments || []), { id: Date.now(), author: employee.name, text: text.trim(), date: new Date().toISOString().slice(0, 10) }] } : item;
    }));
    addNotification(employee.employeeId, "Task progress shared", `Your update on ${selectedTask.title} was added.`, "success");
  };

  return <div className="space-y-7">
    <div className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8"><div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" /><div className="pointer-events-none absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-[var(--color-accent-soft)]/60 blur-3xl" /><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><div className="mb-3 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-dark)]" /><span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent-dark)]">{user.role.name} Workspace</span></div><h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">My Tasks</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">Review your assigned work, update progress, and share task comments.</p></div><div className="flex w-fit items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3"><ClipboardList size={20} className="text-[var(--color-accent-dark)]" /><div><p className="text-[10px] text-[var(--color-text-muted)]">Assigned to you</p><p className="mt-0.5 text-sm font-bold text-[var(--color-text-primary)]">{employeeTasks.length} tasks</p></div></div></div></div>

    <section className="space-y-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><ClipboardList size={20} /></div><div><h2 className="text-lg font-bold text-[var(--color-text-primary)]">Task Overview</h2><p className="text-xs text-[var(--color-text-secondary)]">Your workload and current progress.</p></div></div><TaskStats tasks={employeeTasks} /></section>

    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm"><div className="border-b border-[var(--color-border)] p-4 sm:p-5"><div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between"><div><h2 className="text-lg font-bold text-[var(--color-text-primary)]">Task Workspace</h2><p className="mt-1 text-xs text-[var(--color-text-secondary)]">View and update tasks assigned to you.</p></div><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="relative"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your tasks..." className={`${inputClass} pl-10 pr-9 sm:w-64`} />{search && <button type="button" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"><X size={14} /></button>}</div><div className="relative"><Filter size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={`${inputClass} appearance-none pl-10 pr-8 font-medium sm:w-40`}><option value="All">All Status</option><option value="Pending">To Do</option><option value="In Progress">In Progress</option><option value="Completed">Completed</option></select></div><div className="flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-1"><button type="button" onClick={() => setViewMode("board")} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${viewMode === "board" ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"}`}><LayoutGrid size={15} />Board</button><button type="button" onClick={() => setViewMode("list")} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${viewMode === "list" ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"}`}><List size={15} />List</button></div></div></div>{(search || statusFilter !== "All") && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3"><p className="text-xs text-[var(--color-text-secondary)]">Active filters:{search && <span className="ml-2 rounded-md bg-[var(--color-accent-light)] px-2 py-1 font-semibold text-[var(--color-accent-dark)]">Search: {search}</span>}{statusFilter !== "All" && <span className="ml-2 rounded-md bg-[var(--color-info-bg)] px-2 py-1 font-semibold text-[var(--color-info)]">{statusFilter}</span>}</p><button type="button" onClick={() => { setSearch(""); setStatusFilter("All"); }} className="flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-dark)] hover:text-[var(--color-primary)]"><X size={13} />Clear filters</button></div>}</div>
      <div className="p-4 sm:p-5">{viewMode === "board" ? <TaskBoard tasks={employeeTasks} search={search} statusFilter={statusFilter} onViewDetails={(task) => setSelectedTaskId(task.id)} onStatusChange={handleStatusChange} canEdit={false} canDelete={false} canUpdateStatus /> : <TaskTable tasks={employeeTasks} search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} onViewDetails={(task) => setSelectedTaskId(task.id)} onStatusChange={handleStatusChange} canEdit={false} canDelete={false} canUpdateStatus />}</div>
    </section>

    {selectedTask && createPortal(<TaskViewModal task={selectedTask} onClose={() => setSelectedTaskId(null)} canEdit={false} onAddComment={handleAddComment} canToggleChecklist onToggleChecklistItem={handleChecklistToggle} />, document.body)}
  </div>;
}
