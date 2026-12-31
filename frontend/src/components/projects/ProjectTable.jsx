import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext";
import { canManageProject } from "./projectRules";
import { ProjectStatus } from "./ProjectOverview";

export default function ProjectTable({ result, open }) {
  const { role, employee, timezone } = useWorkspace();
  const { data } = result;
  return <>
    {data.length ? <div className="overflow-x-auto">
      <table className="w-full min-w-[740px] text-left">
        <thead className="bg-[var(--color-surface-secondary)] text-xs uppercase tracking-wide">
          <tr>{["Project", "Manager", "Status", "Created on", "Actions"].map(label =>
            <th scope="col" className="px-5 py-3" key={label}>{label}</th>)}</tr>
        </thead>
        <tbody>{data.map(project => <tr key={project.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface-hover)]">
          <td className="max-w-xs break-words px-5 py-4">
            <Link className="font-semibold hover:underline" to={"/projects/" + project.id}>{project.name}</Link>
            <p className="mt-1 line-clamp-2 text-xs opacity-70">{project.description}</p>
          </td>
          <td className="px-5">{project.manager?.fullName || "Unassigned"}</td>
          <td className="px-5"><ProjectStatus active={project.isActive} /></td>
          <td className="px-5">{new Date(project.createdAt).toLocaleDateString(undefined, { timeZone: timezone || undefined })}</td>
          <td className="px-5"><div className="flex flex-wrap gap-3 text-xs font-semibold">
            <Link to={"/projects/" + project.id}>View</Link>
            {canManageProject(role, employee, project) && <>
              <button onClick={() => open({ project })}>Edit</button>
              {project.isActive && <button className="text-red-600" onClick={() => open({ project, deactivate: true })}>Deactivate</button>}
            </>}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="p-10 text-center">No projects found.</p>}
  </>;
}
