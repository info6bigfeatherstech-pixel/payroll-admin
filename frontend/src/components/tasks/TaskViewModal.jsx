import TaskProgress from "./TaskProgress";
import ProgressForm from "./ProgressForm";
import { useLinkedEmployeeQuery } from "../../services/attendanceApi";
import TaskAssignees from "./TaskAssignees";
import { useRef, useState } from "react";
import { ClipboardList, LoaderCircle } from "lucide-react";
import DirectoryDialog, { action, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { taskScopes, canChangeTask, ROLES } from "../../auth/permissions";
import { useProjectQuery } from "../../services/projectApi";
import { useUpdateTaskProgressMutation, useTaskQuery, useUpdateTaskMutation, useCancelTaskMutation } from "../../services/taskApi";
import { priorities, statuses } from "../../services/taskFields";
import { projectError } from "../projects/projectRules";
import TaskEditModal from "./TaskEditModal";

export default function TaskViewModal({ id, onClose }) {
  const workspace = useWorkspace();
  const query = useTaskQuery(id, { refetchOnMountOrArgChange: true });
  const task = query.currentData;
  const [saveProgress, progress] = useUpdateTaskProgressMutation();
  const identity = useLinkedEmployeeQuery(workspace.user.id, {
    skip: !!workspace.employee || !task || task.status === "CANCELLED" || !taskScopes(workspace.role).length,
  });
  const employee = workspace.employee || identity.currentData;
  const mine = employee?.isActive && task?.status !== "CANCELLED" && taskScopes(workspace.role).length &&
    Array.isArray(task?.assignees) && task.assignees.find(row => row.employee?.id === employee.id);
  const project = useProjectQuery(task?.project?.id, {
    skip: workspace.role !== ROLES.MANAGER || !task?.project || task.createdBy?.id === workspace.user.id,
    refetchOnMountOrArgChange: true,
  });
  const [mode, setMode] = useState("Task details");
  const [update, edit] = useUpdateTaskMutation();
  const [cancel, cancellation] = useCancelTaskMutation();
  const lock = useRef(false);
  const [assigning, setAssigning] = useState(false);
  const busy = progress.isLoading || assigning || edit.isLoading || cancellation.isLoading;
  const error = edit.error || cancellation.error;
  const allowed = task && canChangeTask(workspace, task, project.error || project.isFetching ? null : project.currentData);
  const scopes = taskScopes(workspace.role);
  const canAdd = scopes.includes("USERS") && (task?.project ? task.project.isActive : scopes.includes("DEPARTMENT"));
  function back() {
    edit.reset();
    cancellation.reset();
    setMode("Task details");
  }
  async function save(body) {
    if (lock.current || !allowed) return;
    lock.current = true;
    try {
      const result = await (body ? update({ id, body }) : cancel({ id }));
      if (!result.error) onClose(body ? "Task updated." : "Task cancelled.");
    } finally {
      lock.current = false;
    }
  }
  return <DirectoryDialog title={mode} section="Tasks" icon={ClipboardList} busy={busy} onClose={() => onClose("")}>
    {error && <p className="p-4 text-[var(--color-danger)]" role="alert">{projectError(error)}</p>}
    {query.error ? <p role="alert" className="p-5">{query.error.status === 404 ? "Task not found." : query.error.message}
      <button className={action} onClick={query.refetch}>Retry</button></p>
      : !task || (query.isFetching && mode !== "Manage assignees") ? <div role="status" className="flex gap-2 p-5"><LoaderCircle className="animate-spin" /> Loading task…</div>
      : !Array.isArray(task.assignees) ? <p role="alert" className="p-5">Invalid task response.</p>
      : allowed && mode === "Manage assignees" ? <TaskAssignees task={task} canAdd={canAdd} onBack={back}
        busy={busy || query.isFetching} setBusy={setAssigning} />
      : allowed && mode === "Edit task" ? <TaskEditModal task={task} busy={busy} onClose={back} onSave={save} />
      : allowed && mode === "Cancel task" ? <>
        <p className="break-words p-5">Cancel “{task.title}”? This will prevent further edits.</p>
        <FormActions danger busy={busy} onClose={back} onConfirm={() => save()}>{busy ? "Cancelling…" : "Confirm cancellation"}</FormActions>
      </> : <div className="space-y-4 break-words p-5">
        <h3 className="text-lg font-bold">{task.title}</h3>
        <p className="whitespace-pre-wrap">{task.description || "No description provided"}</p>
        <dl className="grid gap-4 sm:grid-cols-2">
          {Object.entries({ Status: statuses[task.status], Priority: priorities[task.priority], Project: task.project?.name,
            "Created by": task.createdBy?.fullName, Start: task.startDate, Due: task.dueDate }).map(([label, value]) => <div key={label}>
              <dt className="text-xs text-[var(--color-text-muted)]">{label}</dt><dd>{value || "—"}</dd>
            </div>)}
        </dl>
        {task.overdue && <p className="font-semibold text-[var(--color-danger)]">Overdue</p>}
        {mine && <ProgressForm id={task.id} mine={mine} busy={busy} save={saveProgress}
          onSaved={() => onClose("Progress saved.")} />}
        {identity.error && identity.error.status !== 404 && <p role="alert">Could not verify your assignment. <button onClick={identity.refetch}>Retry</button></p>}
        <section className="space-y-3 rounded-2xl border border-[var(--color-border)] p-4">
          <h4 className="flex items-center justify-between gap-2 font-semibold">
            Employee progress
            <span className="rounded-full bg-[var(--color-accent-light)] px-2.5 py-1 text-xs text-[var(--color-accent-dark)]">{task.assignees.length}</span>
          </h4>
          <TaskProgress task={task} detailed />
        </section>
        {project.error && <p role="alert">Could not verify project management access. <button onClick={project.refetch}>Retry</button></p>}
        {allowed && <div className="flex flex-wrap justify-end gap-3">
          {(canAdd || task.assignees.length > 1) && <button disabled={busy} className={action} onClick={() => setMode("Manage assignees")}>Manage assignees</button>}
          <button disabled={busy} className="danger-action" onClick={() => setMode("Cancel task")}>Cancel task</button>
          <button disabled={busy} className={action} onClick={() => setMode("Edit task")}>Edit task</button>
        </div>}
      </div>}
  </DirectoryDialog>;
}
