import { useState } from "react";
import { Users, UserPlus, ArrowRightLeft, Trash2 } from "lucide-react";
import { action } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import AssignTaskDialog from "./AssignTaskDialog";
import { canAssignProjectTask, canManageProject, targetLeads } from "./projectRules";
import ProjectTeamDialog from "./ProjectTeamDialog";

const secondary = "inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs font-semibold text-[var(--color-accent-dark)] hover:bg-blue-50";
const remove = "inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50";
const panel = "min-w-0 rounded-md border border-[var(--color-border)]";

function Person({ person, label }) {
  if (!person) return <p>{label} unassigned</p>;
  return <div className="flex min-w-0 items-center gap-3">
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-900">
      {person.fullName.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}
    </span>
    <div className="min-w-0">
      <p className="font-semibold">{person.fullName} {!person.isActive && <span className="text-xs text-red-700">Inactive</span>}</p>
      <p className="text-xs text-[var(--color-text-secondary)]">{label} &middot; {person.employeeCode}</p>
    </div>
  </div>;
}

export default function ProjectTeam({ project, refreshing }) {
  const { role, employee, user } = useWorkspace();
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const manage = project.isActive && canManageProject(role, employee, project);
  const assign = canAssignProjectTask(role, employee, project);
  const canAdd = manage && project.manager;
  const groups = new Map(project.leads.map(row => [row.employee.id, []]));
  for (const member of project.members) groups.get(member.lead?.id)?.push(member);
  function open(operation, row) {
    setNotice("");
    setDialog({ operation, row });
  }

  return <section className="space-y-4" aria-label="Project team">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold"><Users size={18} /> Project team</h2>
      <span className="mr-auto text-xs text-[var(--color-text-secondary)]">{project.leads.length} leads &middot; {project.members.length} members</span>
      {assign && <button className={secondary + " border border-blue-200 px-3 py-2"} disabled={refreshing} onClick={() => open("task")}>Assign Task</button>}
      {canAdd && <button className={action + " inline-flex items-center gap-2"} disabled={refreshing} onClick={() => open("addLead")}>
        <UserPlus size={15} /> Add Team Lead
      </button>}
    </div>
    {notice && <p role="status" className="rounded bg-emerald-50 p-3 text-emerald-900">{notice}</p>}
    {refreshing && <p role="status">Refreshing team...</p>}
    {!project.isActive && <p className="rounded bg-slate-100 p-3">This project is inactive. Its team is read-only.</p>}
    {manage && !project.manager && <p>Assign a project manager before adding people.</p>}
    <div className={panel + " border-l-4 border-l-blue-600 bg-blue-50 p-4"}>
      <Person person={project.manager} label="Project Manager" />
    </div>
    {!project.leads.length && <p className={panel + " p-6 text-center"}>No team leads assigned yet.{canAdd && " Add a team lead to start assigning members."}</p>}
    <div className="space-y-4 sm:ml-5 sm:border-l sm:pl-5">
      {project.leads.map(lead => {
        const members = groups.get(lead.employee.id);
        return <section key={lead.id} className={panel + " relative"}>
          <span aria-hidden="true" className="absolute -left-5 top-8 hidden w-5 border-t sm:block" />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-md bg-[var(--color-surface-secondary)] p-4">
            <Person person={lead.employee} label="Team Lead" />
            {manage && <div className="flex flex-wrap gap-2">
              {canAdd && lead.employee.isActive && <button className={secondary} disabled={refreshing} onClick={() => open("addMember", lead)}>
                <UserPlus size={14} /> Add Members
              </button>}
              <button className={remove} disabled={refreshing || members.length > 0} onClick={() => open("removeLead", lead)}>
                <Trash2 size={14} /> Remove Team Lead
              </button>
            </div>}
          </div>
          {!members.length && <p className="p-4 text-xs text-slate-600">No members assigned.</p>}
          {manage && members.length > 0 && <p className="px-4 pt-3 text-xs text-slate-600">Transfer or remove all members before removing this lead.</p>}
          <ul className="divide-y px-4 sm:pl-12">
            {members.map(member => <li key={member.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <Person person={member.employee} label="Member" />
              {manage && <div className="flex flex-wrap gap-2">
                {targetLeads(project, member).length > 0 && <button className={secondary} disabled={refreshing} onClick={() => open("transfer", member)}>
                  <ArrowRightLeft size={14} /> Transfer Member
                </button>}
                <button className={remove} disabled={refreshing} onClick={() => open("removeMember", member)}>
                  <Trash2 size={14} /> Remove Member
                </button>
              </div>}
            </li>)}
          </ul>
        </section>;
      })}
    </div>
    {dialog?.operation === "task" ? assign && <AssignTaskDialog project={project} userId={user?.id} leadId={employee?.id} manage={manage}
      onClose={() => setDialog(null)} onSuccess={message => { setDialog(null); setNotice(message); }} />
      : manage && dialog && <ProjectTeamDialog project={project} {...dialog} refreshing={refreshing}
      onClose={() => setDialog(null)} onSuccess={message => { setDialog(null); setNotice(message); }} />}
  </section>;
}
