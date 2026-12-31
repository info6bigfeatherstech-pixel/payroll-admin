import { useRef, useState } from "react";
import { ClipboardList } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { taskScopes } from "../../auth/permissions";
import { useLinkedEmployeeQuery } from "../../services/attendanceApi";
import { useGetDepartmentOptionsQuery } from "../../services/departmentApi";
import { useProjectsQuery } from "../../services/projectApi";
import { useCreateTaskMutation, useTaskAssigneesQuery } from "../../services/taskApi";
import { priorities } from "../../services/taskFields";
import { availableAssignees, canAssignProjectTask, projectError } from "../projects/projectRules";
import EmployeePicker from "../projects/EmployeePicker";
import { assignment, creation, submitOnce, teamRecipients } from "./taskRules";

const labels = { PERSONAL: "Personal", USERS: "Individual employees", TEAM: "Project team", DEPARTMENT: "Department" };
const names = rows => rows.map(row => row.employee.fullName).join(", ") || "None";

export default function TaskCreateModal({ onClose, onCreated }) {
  const { role, user, employee: linked } = useWorkspace();
  const scopes = taskScopes(role);
  const [values, set] = useState({ title: "", description: "", priority: "MEDIUM", startDate: "", dueDate: "",
    ...assignment(scopes.includes("DEPARTMENT") ? "" : scopes[0]) });
  const { assignScope, projectId, departmentId, assigneeIds } = values;
  const [page, setPage] = useState(1);
  const [issue, show] = useState("");
  const lock = useRef(false);
  const [create, mutation] = useCreateTaskMutation();
  const personal = assignScope === "PERSONAL";
  const users = assignScope === "USERS";
  const team = assignScope === "TEAM";
  const department = assignScope === "DEPARTMENT";
  const required = team || !scopes.includes("DEPARTMENT");
  const identity = useLinkedEmployeeQuery(user.id, { skip: !personal || !!linked });
  const employee = linked || identity.currentData;
  const projects = useProjectsQuery({ status: "true", pageSize: 100, page }, { skip: !team && !users });
  const options = (projects.currentData?.data || []).filter(p => canAssignProjectTask(role, employee, p));
  const project = options.find(p => p.id === projectId);
  const directory = useTaskAssigneesQuery({ projectId }, { skip: !users || (!project && (required || !!projectId)) });
  const people = availableAssignees(directory.currentData || []);
  const units = useGetDepartmentOptionsQuery(undefined, { skip: !department });
  const departments = (units.currentData?.data || []).filter(d => d.isActive);
  const queries = [identity, projects, directory, units];
  const loading = queries.some(query => query.isFetching);
  const failed = queries.find(query => query.error);
  const busy = mutation.isLoading;
  function change(update) {
    set({ ...values, ...update });
    show("");
  }
  const bind = key => ({ className: field, value: values[key], onChange: e => change({ [key]: e.target.value }) });
  function submit(event) {
    event.preventDefault();
    if (loading || failed || busy) return;
    const result = creation(values, { role, employee, project, people, departments });
    if (result.error) return show(result.error);
    submitOnce(lock, () => create(result.body), onCreated).then(error => {
      if (error) show(projectError(error));
    });
  }
  if (!scopes.length) return null;
  return <DirectoryDialog wide title="Create task" section="Tasks" icon={ClipboardList} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-4 p-5 sm:grid-cols-2">
        <label className="sm:col-span-2">Task title *<input required minLength={2} maxLength={160} {...bind("title")} /></label>
        <label className="sm:col-span-2">Description<textarea maxLength={4000} {...bind("description")} /></label>
        <label>Priority *<select required {...bind("priority")}>
          {Object.entries(priorities).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <label>Assignment type *<select required className={field} value={assignScope}
          onChange={e => { setPage(1); change(assignment(e.target.value)); }}>
          {!assignScope && <option value="">Select assignment type</option>}
          {scopes.map(key => <option key={key} value={key}>{labels[key]}</option>)}
        </select></label>
        <label>Start date<input type="date" {...bind("startDate")} /></label>
        <label>Due date<input type="date" min={values.startDate} {...bind("dueDate")} /></label>
        <div className="space-y-3 sm:col-span-2">
          {personal && !loading && !failed && <p>{employee?.isActive
            ? "Assigned to you · " + employee.fullName + " (" + employee.employeeCode + ")"
            : "Personal tasks require an active linked employee."}</p>}
          {(team || users) && <>
            <label className="block">Project {required && "*"}
              <select required={required} className={field} value={projectId}
                onChange={e => change(assignment(assignScope, e.target.value))}>
                <option value="">{required ? "Select a project" : "No project"}</option>
                {options.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            {!options.length && !projects.isFetching && !projects.error && <p>No eligible projects on this page.</p>}
            {projects.currentData?.meta?.totalPages > 1 && <div className="flex justify-between">
              {[-1, 1].map(step => <button key={step} type="button" className="underline disabled:opacity-40"
                disabled={page + step < 1 || page + step > projects.currentData.meta.totalPages}
                onClick={() => { setPage(page + step); change(assignment(assignScope)); }}>
                {step < 0 ? "Previous projects" : "More projects"}</button>)}
            </div>}
            {project && <div className="max-h-40 space-y-1 overflow-auto rounded-xl bg-[var(--color-surface-secondary)] p-3 text-xs">
              <p>Manager · {project.manager?.fullName || "None"}</p>
              <p>Team leads · {names(project.leads)}</p>
              <p>Members · {names(project.members)}</p>
              {team && <p className="font-bold">Recipients · {teamRecipients(project, role, employee).map(p => p.fullName).join(", ") || "No active team members"}</p>}
            </div>}
          </>}
          {department && <label className="block">Department *
            <select className={field} required value={departmentId} onChange={e => change({ departmentId: e.target.value })}>
              <option value="">Select a department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            {!loading && !failed && (departments.length ? "All active employees in this department will be assigned (maximum 50)." : "No active departments.")}
          </label>}
          {loading && <p role="status">Loading assignment options…</p>}
          {failed && <p role="alert">{failed.error.message || failed.error.data?.error?.message || "Could not load options."}
            {" "}<button type="button" className="underline" onClick={failed.refetch}>Retry</button></p>}
          {users && !loading && !failed && (!required || project) && (people.length
            ? <EmployeePicker key={projectId} people={people} ids={assigneeIds} limit={50} onChange={ids => change({ assigneeIds: ids })} />
            : <p>No eligible employees.</p>)}
          {issue && <p role="alert" className="text-[var(--color-danger)]">{issue}</p>}
        </div>
      </fieldset>
      <FormActions busy={busy} disabled={loading || !!failed || (personal && !employee?.isActive)} onClose={onClose}>
        {busy ? "Creating…" : "Create task"}
      </FormActions>
    </form>
  </DirectoryDialog>;
}