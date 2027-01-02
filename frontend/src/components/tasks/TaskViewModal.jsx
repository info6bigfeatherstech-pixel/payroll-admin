import TaskProgress from "./TaskProgress";
import ProgressForm from "./ProgressForm";
import { useLinkedEmployeeQuery } from "../../services/attendanceApi";
import TaskAssignees from "./TaskAssignees";
import { useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import TaskChecklist from "./TaskChecklist";
import TaskComments from "./TaskComments";
import TaskProofs from "./TaskProofs";
import TaskActivity, { TaskSkeleton } from "./TaskActivity";
import { collaborationAccess } from "../../services/taskCollaboration";
import DirectoryDialog, { action, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { taskScopes, canChangeTask, ROLES } from "../../auth/permissions";
import { useProjectQuery } from "../../services/projectApi";
import { useUpdateTaskProgressMutation, useTaskQuery, useUpdateTaskMutation, useCancelTaskMutation } from "../../services/taskApi";
import { priorities, statuses } from "../../services/taskFields";
import { projectError } from "../projects/projectRules";
import TaskEditModal from "./TaskEditModal";

const panels = { Checklist: TaskChecklist, Comments: TaskComments, Proofs: TaskProofs, Activity: TaskActivity };

export default function TaskViewModal(props) {
  return <TaskDetails key={props.id} {...props} />;
}

function TaskDetails({ id, onClose }) {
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
  const [tab, setTab] = useState("Overview");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const busy = saving || progress.isLoading || assigning || edit.isLoading || cancellation.isLoading;
  const access = Array.isArray(task?.assignees) && collaborationAccess({ ...workspace, employee }, task,
    project.error || project.isFetching ? null : project.currentData);
  const Panel = access?.visible && panels[tab];
  async function run(mutate, args, message) {
    if (lock.current || busy || query.isFetching) return false;
    lock.current = true;
    setSaving(true);
    setNotice(null);
    try {
      const result = await mutate({ id, ...args });
      setNotice(result.error ? { error: projectError(result.error) } : { message });
      return !result.error;
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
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
      : !task || (query.isFetching && !Panel && mode !== "Manage assignees") ? <TaskSkeleton>Loading task…</TaskSkeleton>
      : !Array.isArray(task.assignees) ? <p role="alert" className="p-5">Invalid task response.</p>
      : allowed && mode === "Manage assignees" ? <TaskAssignees task={task} canAdd={canAdd} onBack={back}
        busy={busy || query.isFetching} setBusy={setAssigning} />
      : allowed && mode === "Edit task" ? <TaskEditModal task={task} busy={busy} onClose={back} onSave={save} />
      : allowed && mode === "Cancel task" ? <>
        <p className="break-words p-5">Cancel “{task.title}”? This will prevent further edits.</p>
        <FormActions danger busy={busy} onClose={back} onConfirm={() => save()}>{busy ? "Cancelling…" : "Confirm cancellation"}</FormActions>
      </> : <div className="space-y-4 break-words p-5">
        <h3 className="text-lg font-bold">{task.title}</h3>
        {access.visible && <nav aria-label="Task details" className="flex flex-wrap gap-1 rounded-xl bg-[var(--color-surface-secondary)] p-1">
          {["Overview", ...Object.keys(panels)].map(name => <button key={name} aria-pressed={name === tab}
            disabled={busy} onClick={() => { setTab(name); setNotice(null); }}
            className={"flex-1 rounded-lg px-2 py-2 text-xs font-semibold disabled:opacity-60 " +
              (name === tab ? "bg-[var(--color-primary)] text-[var(--color-accent)]" : "hover:bg-[var(--color-surface)]")}>{name}</button>)}
        </nav>}
        {Panel ? <section aria-label={tab} className="space-y-4">
          {saving || query.isFetching ? <p role="status">{saving ? "Saving…" : "Refreshing task…"}</p>
            : notice && <p role={notice.error ? "alert" : "status"}>{notice.error || notice.message}</p>}
          {tab !== "Activity" && !Array.isArray(task[tab === "Checklist" ? "checklistItems" : tab.toLowerCase()])
            ? <p role="alert">Missing task data. <button onClick={query.refetch}>Retry</button></p>
            : <Panel task={task} access={access} busy={busy || query.isFetching} run={run} />}
        </section> : <>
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
        </>}
      </div>}
  </DirectoryDialog>;
}
