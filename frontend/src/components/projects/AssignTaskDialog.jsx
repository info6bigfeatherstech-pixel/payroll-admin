import { useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { projectApi } from "../../services/projectApi";
import { useSearch } from "../../services/workforce";
import EmployeePicker from "./EmployeePicker";
import { assignmentError, assignmentPool, assignmentRows, projectError } from "./projectRules";

export default function AssignTaskDialog({ project, userId, leadId, manage, onClose, onSuccess }) {
  const [existing, setExisting] = useState(false);
  const [taskId, setTaskId] = useState("");
  const [title, setTitle] = useState("");
  const [ids, setIds] = useState([]);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const [search, setSearch] = useState("");
  const term = search.trim();
  const debounced = useSearch(search);
  const pending = manage && term && term !== debounced;
  const directory = projectApi.useProjectEmployeeSearchQuery(debounced, {
    skip: !manage || !term || !!pending || (existing && !taskId),
  });
  const tasks = projectApi.useProjectTasksQuery(project.id, { skip: !existing });
  const [assign, { isLoading: busy }] = projectApi.useAssignProjectTaskMutation();
  const options = (tasks.currentData || []).filter(item => item.project?.id === project.id &&
    item.status !== "CANCELLED" && (manage || (userId && item.createdBy?.id === userId)));
  const task = existing ? options.find(item => item.id === taskId) : undefined;
  const people = assignmentPool(project, manage, leadId, task);
  const employeeIds = ids.filter(id => people.some(person => person.id === id));
  const limit = 50 - (task?.assignees.length || 0);
  const failed = existing && tasks.error ? tasks : null;
  const loading = existing && tasks.isFetching;
  const rows = assignmentRows(people, employeeIds, term,
    manage ? (pending ? [] : directory.currentData || []) : undefined);
  const message = !term ? <p>Search by name or employee code to find project members.</p>
    : pending || directory.isFetching ? <p role="status">Searching employees...</p>
    : directory.error ? <p role="alert">{projectError(directory.error)} <button type="button" className="underline" onClick={directory.refetch}>Retry</button></p>
    : rows.length === employeeIds.length ? <p>No additional matching employees.</p> : null;
  const disabled = Boolean(failed || loading || !employeeIds.length || employeeIds.length > limit ||
    (existing ? !task : title.trim().length < 2));

  function reset() {
    setError("");
    setIds([]);
    setSearch("");
    setTaskId("");
  }

  async function submit(event) {
    event.preventDefault();
    if (lock.current || disabled) return;
    lock.current = true;
    setError("");
    try {
      await assign({ id: project.id, taskId: task?.id, title, employeeIds }).unwrap();
      onSuccess((task ? task.title : title.trim()) + " assigned to " + employeeIds.length + " people.");
    } catch (issue) {
      setIds(employeeIds.filter(id => !issue.completed?.includes(id)));
      setError(assignmentError(issue, people));
    } finally {
      lock.current = false;
    }
  }

  return <DirectoryDialog section={project.name} title="Assign Task" icon={ClipboardList} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4 p-5 text-sm">
        <div className="page-tabs">
          {[false, true].map(value => <button key={String(value)} type="button" aria-pressed={existing === value}
            onClick={() => { if (existing !== value) { reset(); setExisting(value); } }}>
            {value ? "Existing task" : "New task"}
          </button>)}
        </div>
        {!existing ? <label className="block">Task title
          <input required className={field} minLength={2} maxLength={160} value={title} onChange={event => setTitle(event.target.value)} />
        </label> : <label className="block">Project task
          <select required className={field} value={taskId} onChange={event => { reset(); setTaskId(event.target.value); }}>
            <option value="">Select a task</option>
            {options.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>}
        {task && <p className="text-xs">Already assigned to {task.assignees.map(row => row.employee.fullName).join(", ") || "nobody"}</p>}
        {failed ? <p role="alert">{projectError(failed.error)} <button type="button" className="underline" onClick={failed.refetch}>Retry</button></p>
          : loading ? <p role="status">Loading assignment options...</p>
          : existing && !options.length ? <p>No editable tasks in this project.</p>
          : (!existing || task) && (limit <= 0 ? <p>This task already has 50 assignees.</p>
            : people.length ? <EmployeePicker lookup={{ value: search, change: setSearch, message }} people={rows} ids={employeeIds} onChange={setIds} limit={limit} />
            : <p>No eligible employees to add.</p>)}
        {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-800">{error}</p>}
      </fieldset>
      <FormActions busy={busy} disabled={disabled} onClose={onClose}>
        {busy ? "Assigning..." : existing ? "Add assignees" : "Create and assign"}
      </FormActions>
    </form>
  </DirectoryDialog>;
}
