import { useRef, useState } from "react";
import { action } from "../DirectoryDialog";
import EmployeePicker from "../projects/EmployeePicker";
import { assignmentError, availableAssignees } from "../projects/projectRules";
import { useTaskAssigneesQuery, useAddTaskAssigneesMutation, useRemoveTaskAssigneeMutation } from "../../services/taskApi";
import { selectionIssue, submitOnce } from "./taskRules";

export default function TaskAssignees({ task, canAdd, onBack, busy, setBusy }) {
  const [ids, select] = useState([]);
  const [target, confirm] = useState(null);
  const [notice, notify] = useState("");
  const [error, show] = useState("");
  const lock = useRef(false);
  const limit = 50 - task.assignees.length;
  const directory = useTaskAssigneesQuery({ projectId: task.project?.id }, { skip: !canAdd || limit <= 0 });
  const people = availableAssignees(directory.currentData || [], task);
  const [add] = useAddTaskAssigneesMutation();
  const [remove] = useRemoveTaskAssigneeMutation();
  const selected = ids.filter(id => people.some(person => person.id === id));
  async function save() {
    if (busy || lock.current) return;
    if (!target) {
      const issue = selectionIssue(selected, people, limit);
      if (issue) return show(issue);
    }
    setBusy(true);
    notify("");
    show("");
    try {
      const failure = await submitOnce(lock, () => target
        ? remove({ id: task.id, employeeId: target.id })
        : add({ id: task.id, employeeIds: selected }), () => {
        notify(target ? "Assignee removed." : "Assignees added.");
        select([]);
        confirm(null);
      });
      if (failure) {
        show(assignmentError(failure, people));
        if (failure.completed) select(selected.filter(id => !failure.completed.includes(id)));
      }
    } finally {
      setBusy(false);
    }
  }
  return <fieldset disabled={busy} className="space-y-4 p-5">
    <h3 className="break-words font-bold">{task.title}</h3>
    {target ? <div className="space-y-3">
      <p>Remove {target.fullName} from this task?</p>
      <button onClick={() => { confirm(null); show(""); }}>Keep assignee</button>
      <button className="danger-action ml-3" onClick={save}>Confirm removal</button>
    </div> : <>
      <ul className="max-h-48 divide-y overflow-auto">
        {task.assignees.map(({ employee }) => <li key={employee.id} className="flex items-center justify-between gap-2 py-2">
          <span>{employee.fullName} · {employee.employeeCode}</span>
          {task.assignees.length > 1 && <button aria-label={"Remove " + employee.fullName}
            className="text-[var(--color-danger)]" onClick={() => { confirm(employee); show(""); notify(""); }}>Remove</button>}
        </li>)}
      </ul>
      {task.assignees.length === 1 && <p>At least one assignee must remain.</p>}
      {canAdd && (limit <= 0 ? <p>This task already has 50 assignees.</p>
        : directory.error ? <p role="alert">{directory.error.message} <button onClick={directory.refetch}>Retry</button></p>
        : directory.isFetching ? <p role="status">Loading eligible employees…</p>
        : !people.length ? <p>No eligible employees to add.</p> : <>
          <EmployeePicker people={people} ids={selected} onChange={select} limit={limit} />
          <button disabled={!selected.length} className={action} onClick={save}>Add assignees</button>
        </>)}
      <button className="ml-3 underline" onClick={onBack}>Back to task</button>
    </>}
    {busy && <p role="status">Updating assignees…</p>}
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert" className="text-[var(--color-danger)]">{error}</p>}
  </fieldset>;
}