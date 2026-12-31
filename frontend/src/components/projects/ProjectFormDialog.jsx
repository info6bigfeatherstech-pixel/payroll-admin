import { useRef, useState } from "react";
import { FolderKanban } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { useReportingManagersQuery } from "../../services/workforce";
import { useCreateProjectMutation, useUpdateProjectMutation, useDeactivateProjectMutation } from "../../services/projectApi";
import { ROLES } from "../../auth/permissions";
import { eligibleManager, projectBody, projectError } from "./projectRules";

export default function ProjectFormDialog({ project, deactivate, role, onClose, onSuccess }) {
  const assign = role === ROLES.SUPER_ADMIN || role === ROLES.HR;
  const directory = useReportingManagersQuery(undefined, { skip: !assign || deactivate });
  const managers = directory.data?.filter(eligibleManager) || [];
  const [create, creating] = useCreateProjectMutation();
  const [update, updating] = useUpdateProjectMutation();
  const [disable, disabling] = useDeactivateProjectMutation();
  const busy = creating.isLoading || updating.isLoading || disabling.isLoading;
  const lock = useRef(false);
  const [error, setError] = useState("");
  const title = deactivate ? "Deactivate project" : project ? "Edit project" : "Create project";
  const current = project?.manager;

  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setError("");
    try {
      if (deactivate) {
        await disable({ id: project.id }).unwrap();
      } else {
        const body = projectBody(Object.fromEntries(new FormData(event.currentTarget)), project, assign);
        await (project ? update({ id: project.id, body }) : create(body)).unwrap();
      }
      onSuccess(deactivate ? "Project deactivated." : project ? "Project updated." : "Project created.");
    } catch (issue) {
      setError(projectError(issue));
    } finally {
      lock.current = false;
    }
  }

  return <DirectoryDialog title={title} section="Projects" icon={FolderKanban} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="space-y-4 p-6 text-sm">
        {deactivate ? <p className="break-words">Deactivate <strong>{project.name}</strong>? The project will remain available under Inactive and can be reactivated later.</p> : <>
          <label className="block">Project name<input className={field} name="name" required maxLength={120} defaultValue={project?.name} /></label>
          <label className="block">Description<textarea className={field} name="description" rows={4} maxLength={500} defaultValue={project?.description || ""} /></label>
          {assign ? <div>
            <label>Project manager<select className={field} name="managerEmployeeId" required={!project}
              defaultValue={current?.id || ""} disabled={directory.isLoading || !!directory.error}>
              {!current && <option value="">{directory.isLoading ? "Loading managers?" : "Select a manager"}</option>}
              {current && !managers.some(m => m.id === current.id) && <option value={current.id}>{current.fullName} (current)</option>}
              {managers.map(m => <option key={m.id} value={m.id}>{m.fullName} ? {m.employeeCode}</option>)}
            </select></label>
            {directory.error ? <p role="alert">{directory.error.message} <button type="button" className="underline" onClick={directory.refetch}>Retry</button></p>
              : !directory.isLoading && !managers.length && <p>No active employees with an active Manager login found.</p>}
          </div> : <p>Project manager ? {current?.fullName || "You"}</p>}
          {project && !project.isActive && <label className="block"><input type="checkbox" name="reactivate" /> Reactivate this project</label>}
        </>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
      </fieldset>
      <FormActions busy={busy} onClose={onClose} danger={deactivate} disabled={!project && assign && (!managers.length || !!directory.error)}>
        {busy ? "Saving?" : project && !deactivate ? "Save changes" : title}
      </FormActions>
    </form>
  </DirectoryDialog>;
}
