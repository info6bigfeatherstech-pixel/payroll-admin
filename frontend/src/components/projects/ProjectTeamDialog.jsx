import { useRef, useState } from "react";
import EmployeePicker from "./EmployeePicker";
import { Users } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { useReportingManagersQuery } from "../../services/workforce";
import { projectApi } from "../../services/projectApi";
import { assignmentError, eligiblePeople, projectError, targetLeads } from "./projectRules";

const operations = {
  addLead: ["Add Team Lead", "addProjectLead", "Team lead added."],
  addMember: ["Add Members", "addProjectMembers", "Members added."],
  transfer: ["Transfer Member", "transferProjectMember", "Member transferred."],
  removeLead: ["Remove Team Lead", "removeProjectLead", "Team lead removed."],
  removeMember: ["Remove Member", "removeProjectMember", "Member removed."],
};

export default function ProjectTeamDialog({ project, operation, row, refreshing, onClose, onSuccess }) {
  const [title, endpoint, success] = operations[operation];
  const [save, { isLoading: busy }] = projectApi.endpoints[endpoint].useMutation();
  const [ids, setIds] = useState([]);
  const multiple = operation === "addMember";
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const lock = useRef(false);
  const adding = operation === "addLead" || operation === "addMember";
  const transfer = operation === "transfer";
  const removing = !adding && !transfer;
  const directory = useReportingManagersQuery(undefined, { skip: !adding, refetchOnMountOrArgChange: 30 });
  const choices = transfer ? targetLeads(project, row)
    : adding ? eligiblePeople(project, directory.currentData || [], operation === "addLead") : [];
  const employeeIds = ids.filter(id => choices.some(person => person.id === id));
  const disabled = refreshing || (!removing && (multiple ? !employeeIds.length : !choices.some(person => person.id === selected))) ||
    (adding && (directory.isFetching || directory.isError));

  async function submit(event) {
    event.preventDefault();
    if (disabled || lock.current) return;
    lock.current = true;
    setError("");
    try {
      await save({
        id: project.id,
        employeeIds,
        employeeId: adding ? selected : row.employee.id,
        leadEmployeeId: transfer ? selected : operation === "addMember" ? row.employee.id : undefined,
      }).unwrap();
      onSuccess(multiple ? "Added to project: " + employeeIds.length : success);
    } catch (issue) {
      if (multiple) {
        setIds(employeeIds.filter(id => !issue.completed?.includes(id)));
        setError(assignmentError(issue, choices));
      } else setError(projectError(issue) || "Unable to update this team.");
    } finally {
      lock.current = false;
    }
  }

  return <DirectoryDialog title={title} section={project.name} icon={Users} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4 p-5 text-sm">
        {removing && <p>Remove <strong>{row.employee.fullName}</strong> from <strong>{project.name}</strong>? This only affects this project.</p>}
        {transfer && <p>Move <strong>{row.employee.fullName}</strong> from {row.lead.fullName} to another active lead on this project.</p>}
        {adding && <p>Showing active direct reports of <strong>{project.manager.fullName}</strong> who are not on this project.
          {operation === "addLead" ? " An active Team Lead login is required." : <> Assign to <strong>{row.employee.fullName}</strong>.</>}</p>}
        {adding && directory.isError ? <p role="alert">{projectError(directory.error)} <button type="button" className="underline" onClick={directory.refetch}>Retry</button></p>
          : adding && !directory.currentData ? <p role="status">Loading eligible employees...</p>
          : multiple && choices.length ? <EmployeePicker people={choices} ids={employeeIds} onChange={setIds} />
          : !removing && (choices.length ? <label className="block">{transfer ? "New team lead" : operation === "addLead" ? "Team lead" : "Employee"}
            <select required className={field} value={selected} onChange={event => { setSelected(event.target.value); setError(""); }}>
              <option value="">Select a person</option>
              {choices.map(person => <option key={person.id} value={person.id}>{person.fullName} ({person.employeeCode})</option>)}
            </select>
          </label> : <p role="status">{operation === "addMember" ? "No eligible employees available." : "No eligible team leads available."}</p>)}
        {error && <p role="alert" className="rounded bg-red-50 p-3 text-red-800">{error}</p>}
      </fieldset>
      <FormActions busy={busy} disabled={disabled} danger={removing} onClose={onClose}>
        {busy ? "Saving..." : title}
      </FormActions>
    </form>
  </DirectoryDialog>;
}
