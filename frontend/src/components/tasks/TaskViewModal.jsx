import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Crown,
  Flag,
  MessageSquare,
  Plus,
  Pencil,
  Save,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";

function TaskViewModal({ task, onClose, onEdit, canEdit = true, onAddComment, canManageChecklist = false, canToggleChecklist = false, onChecklistChange, onToggleChecklistItem }) {
  const [commentDraft, setCommentDraft] = useState("");
  const [newChecklistItem, setNewChecklistItem] = useState("");
  const [editingChecklistId, setEditingChecklistId] = useState(null);
  const [editingChecklistTitle, setEditingChecklistTitle] = useState("");
  if (!task) return null;

  const employees = task.assignedEmployees?.length
    ? task.assignedEmployees
    : [{ id: task.employeeId, name: task.employeeName, department: task.department }];
  const checklist = task.checklist || [];
  const completedCount = checklist.filter((item) => item.completed).length;
  const updateChecklist = (nextChecklist, message) => {
    onChecklistChange?.(task.id, nextChecklist, message);
  };
  const handleAddChecklistItem = (event) => {
    event.preventDefault();
    const title = newChecklistItem.trim();
    if (!title) return;
    updateChecklist(
      [...checklist, { id: Date.now(), title, completed: false }],
      `Checklist item added: ${title}`,
    );
    setNewChecklistItem("");
  };
  const handleToggleChecklistItem = (item) => {
    if (canManageChecklist) {
      updateChecklist(
        checklist.map((current) => current.id === item.id
          ? { ...current, completed: !current.completed }
          : current),
        `Checklist item ${item.completed ? "reopened" : "completed"}: ${item.title}`,
      );
      return;
    }

    if (canToggleChecklist) onToggleChecklistItem?.(task.id, item.id);
  };
  const handleSaveChecklistEdit = (item) => {
    const title = editingChecklistTitle.trim();
    if (!title) return;
    updateChecklist(
      checklist.map((current) => current.id === item.id ? { ...current, title } : current),
      `Checklist item renamed: ${title}`,
    );
    setEditingChecklistId(null);
    setEditingChecklistTitle("");
  };
  const handleDeleteChecklistItem = (item) => {
    if (!window.confirm(`Delete checklist item "${item.title}"?`)) return;
    updateChecklist(
      checklist.filter((current) => current.id !== item.id),
      `Checklist item deleted: ${item.title}`,
    );
  };
  const progress = task.status === "Completed"
    ? 100
    : Math.min(100, Math.max(0, Number(task.progress) || 0));
  const formatDate = (date) => {
    if (!date) return "Not set";
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-view-title"
        className="my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        <header className="relative shrink-0 overflow-hidden bg-[var(--color-primary)] px-6 py-6 sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)]">
                <ClipboardList size={23} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">Task Management</p>
                <h2 id="task-view-title" className="mt-1 truncate text-xl font-bold text-white sm:text-2xl">Task Details</h2>
                <p className="mt-1 text-xs text-white/70">Review task information and assignment.</p>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close task details" className="shrink-0 rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:bg-white/20">
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-7 sm:px-8">
          <section className="rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[var(--color-surface)] px-3 py-1.5 text-xs font-bold text-[var(--color-text-secondary)]">TASK-{task.id}</span>
              <span className="rounded-lg bg-[var(--color-accent-light)] px-3 py-1.5 text-xs font-bold text-[var(--color-accent-dark)]">{task.status}</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-warning-bg)] px-3 py-1.5 text-xs font-bold text-[var(--color-warning)]"><Flag size={13} />{task.priority || "Normal"} Priority</span>
            </div>
            <h3 className="mt-4 text-lg font-bold tracking-tight text-[var(--color-text-primary)]">{task.title}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">{task.description || "No description provided."}</p>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-[var(--color-text-primary)]">Task Information</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoCard icon={CalendarDays} label="Due Date" value={formatDate(task.dueDate)} />
              <InfoCard icon={Clock3} label="Assigned Date" value={formatDate(task.assignedDate)} />
              <InfoCard icon={task.assignmentType === "team" ? Users : UserRound} label="Assignment" value={task.assignmentType === "team" || employees.length > 1 ? "Team task" : "Individual task"} />
              <InfoCard icon={Users} label="Assigned Members" value={`${employees.length} ${employees.length === 1 ? "member" : "members"}`} />
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Progress</h3>
              <span className="text-sm font-bold text-[var(--color-text-primary)]">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
              <div className="h-full rounded-full bg-[var(--color-accent)] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-[var(--color-text-primary)]">Assigned Employees</h3>
            <div className="space-y-2">
              {employees.map((employee, index) => (
                <div key={employee.id || index} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-xs font-bold text-[var(--color-accent-dark)]">{String(employee.name || "NA").split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">{employee.name || "Employee"}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">{employee.department || "Department not set"}</p>
                    </div>
                  </div>
                  {employee.id === task.teamLeaderId && (task.assignmentType === "team" || employees.length > 1) && <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--color-accent-light)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--color-accent-dark)]"><Crown size={12} />Team lead</span>}
                </div>
              ))}
            </div>
          </section>

          {(checklist.length > 0 || canManageChecklist) && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Checklist</h3>
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">{completedCount} of {checklist.length} complete</span>
              </div>
              <div className="space-y-2 rounded-2xl border border-[var(--color-border)] p-4">
                {checklist.map((item) => (
                  <div key={item.id || item.title} className="flex items-center gap-2.5 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-2.5 text-sm text-[var(--color-text-secondary)]">
                    {canManageChecklist || canToggleChecklist ? (
                      <input
                        type="checkbox"
                        checked={Boolean(item.completed)}
                        onChange={() => handleToggleChecklistItem(item)}
                        aria-label={`Mark ${item.title} ${item.completed ? "incomplete" : "complete"}`}
                        className="h-4 w-4 shrink-0 accent-[var(--color-accent-dark)]"
                      />
                    ) : (
                      <CheckCircle2 size={16} className={item.completed ? "text-[var(--color-success)]" : "text-[var(--color-text-light)]"} />
                    )}
                    {canManageChecklist && editingChecklistId === item.id ? (
                      <>
                        <input
                          autoFocus
                          value={editingChecklistTitle}
                          onChange={(event) => setEditingChecklistTitle(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              handleSaveChecklistEdit(item);
                            }
                          }}
                          aria-label="Edit checklist item"
                          className="min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]"
                        />
                        <button type="button" onClick={() => handleSaveChecklistEdit(item)} aria-label="Save checklist item" className="rounded-lg p-1.5 text-[var(--color-success)] hover:bg-[var(--color-success-bg)]">
                          <Save size={15} />
                        </button>
                        <button type="button" onClick={() => { setEditingChecklistId(null); setEditingChecklistTitle(""); }} aria-label="Cancel checklist edit" className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface)]">
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className={`min-w-0 flex-1 ${item.completed ? "line-through opacity-70" : ""}`}>{item.title}</span>
                        {canManageChecklist && (
                          <>
                            <button type="button" onClick={() => { setEditingChecklistId(item.id); setEditingChecklistTitle(item.title); }} aria-label={`Edit ${item.title}`} className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-accent-dark)]">
                              <Pencil size={14} />
                            </button>
                            <button type="button" onClick={() => handleDeleteChecklistItem(item)} aria-label={`Delete ${item.title}`} className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-danger-bg)] hover:text-[var(--color-danger)]">
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                ))}
                {canManageChecklist && (
                  <form onSubmit={handleAddChecklistItem} className="flex gap-2 pt-1">
                    <input
                      value={newChecklistItem}
                      onChange={(event) => setNewChecklistItem(event.target.value)}
                      maxLength={160}
                      placeholder="Add a checklist item"
                      aria-label="New checklist item"
                      className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]"
                    />
                    <button type="submit" disabled={!newChecklistItem.trim()} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2.5 text-xs font-bold text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40">
                      <Plus size={14} />
                      Add
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {(task.comments?.length > 0 || onAddComment) && (
            <section>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]"><MessageSquare size={16} className="text-[var(--color-accent-dark)]" />Comments</h3>
              <div className="space-y-2">
                {(task.comments || []).map((comment, index) => (
                  <div key={comment.id || index} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">{comment.author || "Team"}<span className="ml-2 font-normal text-[var(--color-text-muted)]">{formatDate(comment.date)}</span></p>
                    <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">{comment.text}</p>
                  </div>
                ))}
              </div>
              {onAddComment && <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); const text = commentDraft.trim(); if (!text) return; onAddComment(text); setCommentDraft(""); }}><input value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} maxLength={500} placeholder="Add a progress update" aria-label="Add task comment" className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]" /><button type="submit" disabled={!commentDraft.trim()} className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-[var(--color-accent)] disabled:opacity-40">Add comment</button></form>}
            </section>
          )}
        </div>

        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
          <button type="button" onClick={onClose} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]">Close</button>
          {canEdit && <button type="button" onClick={() => onEdit(task)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg"><Pencil size={15} />Edit Task</button>}
        </footer>
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
      <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]"><Icon size={15} />{label}</div>
      <p className="mt-2 text-sm font-bold text-[var(--color-text-primary)]">{value}</p>
    </div>
  );
}

export default TaskViewModal;
