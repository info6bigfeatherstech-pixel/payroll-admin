import TaskAssignees from "./TaskAssignees";
import { useRef, useState } from "react";
import { ClipboardList, LoaderCircle } from "lucide-react";
import DirectoryDialog, { action, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { taskScopes, canChangeTask, ROLES } from "../../auth/permissions";
import { useProjectQuery } from "../../services/projectApi";
import { useTaskQuery, useUpdateTaskMutation, useCancelTaskMutation } from "../../services/taskApi";
import { assigneeNames, priorities, statuses } from "../../services/taskFields";
import { projectError } from "../projects/projectRules";
import TaskEditModal from "./TaskEditModal";

export default function TaskViewModal({ id, onClose }) {
  const workspace = useWorkspace();
  const query = useTaskQuery(id, { refetchOnMountOrArgChange: true });
  const task = query.currentData;
  const project = useProjectQuery(task?.project?.id, {
    skip: workspace.role !== ROLES.MANAGER || !task?.project || task.createdBy?.id === workspace.user.id,
    refetchOnMountOrArgChange: true,
  });
  const [mode, setMode] = useState("Task details");
  const [update, edit] = useUpdateTaskMutation();
  const [cancel, cancellation] = useCancelTaskMutation();
  const lock = useRef(false);
  const [assigning, setAssigning] = useState(false);
  const busy = assigning || edit.isLoading || cancellation.isLoading;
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
            "Created by": task.createdBy?.fullName, Start: task.startDate, Due: task.dueDate,
            Assignees: assigneeNames(task) }).map(([label, value]) => <div key={label}>
              <dt className="text-xs text-[var(--color-text-muted)]">{label}</dt><dd>{value || "—"}</dd>
            </div>)}
        </dl>
        {project.error && <p role="alert">Could not verify project management access. <button onClick={project.refetch}>Retry</button></p>}
        {allowed && <div className="flex flex-wrap justify-end gap-3">
          {(canAdd || task.assignees.length > 1) && <button className={action} onClick={() => setMode("Manage assignees")}>Manage assignees</button>}
          <button className="danger-action" onClick={() => setMode("Cancel task")}>Cancel task</button>
          <button className={action} onClick={() => setMode("Edit task")}>Edit task</button>
        </div>}
      </div>}
  </DirectoryDialog>;
}