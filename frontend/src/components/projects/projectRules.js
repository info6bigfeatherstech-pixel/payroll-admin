import { hasPermission, PERMISSIONS, ROLES } from "../../auth/permissions.js";

export function canManageProject(role, employee, project) {
  if (!hasPermission(role, PERMISSIONS.PROJECTS_MANAGE)) return false;
  return role !== ROLES.MANAGER || Boolean(employee?.id && (!project || project.manager?.id === employee.id));
}

export function eligibleManager(employee) {
  return employee.isActive && employee.user?.isActive && employee.user.role?.code === "MANAGER";
}

export function projectBody(values, project, assignManager) {
  const name = values.name.trim().replace(/\s+/g, " ");
  const description = values.description.trim() || null;
  if (name.length < 2 || name.length > 120) throw new Error("Enter a project name of 2 to 120 characters.");
  if (description?.length > 500) throw new Error("Use up to 500 characters for the description.");
  const body = { name, description };
  if (assignManager) {
    if (!values.managerEmployeeId && !project) throw new Error("Select an active manager.");
    if (values.managerEmployeeId && values.managerEmployeeId !== project?.manager?.id) body.managerEmployeeId = values.managerEmployeeId;
  }
  if (project?.isActive === false && values.reactivate) body.isActive = true;
  return body;
}

export function projectError(error) {
  const issues = [error.details?.formErrors, ...Object.values(error.details?.fieldErrors || {})].flat();
  return issues.filter(issue => typeof issue === "string").join(" ") || error.message;
}

export function projectPage(page, totalPages = 0) {
  return Math.max(1, Math.min(page, totalPages));
}

export function resetProjectPage({ search, status, pageSize }) {
  return { search, status, pageSize, page: 1 };
}

export function eligiblePeople(project, directory, asLead) {
  if (!project.manager) return [];
  const assigned = new Set([project.manager.id, ...project.leads.map(row => row.employee.id),
    ...project.members.map(row => row.employee.id)]);
  return directory.filter(person => person.isActive && !assigned.has(person.id) &&
    person.reportingManager?.id === project.manager.id &&
    (!asLead || (person.user?.isActive && person.user.role?.code === "TEAM_LEAD")));
}

export function targetLeads(project, member) {
  return project.leads.map(row => row.employee).filter(lead =>
    lead.isActive && lead.id !== member?.lead?.id && lead.id !== member?.employee.id);
}

export function assignmentError(issue, people) {
  const name = people.find(person => person.id === issue.employeeId)?.fullName;
  const count = issue.completed?.length;
  return (count ? "Successfully added " + count + ". " : "") +
    (name ? name + ": " : "") + (projectError(issue) || "Unable to assign employees.");
}


export function canAssignProjectTask(role, employee, project) {
  return project.isActive && (canManageProject(role, employee, project) ||
    (role === ROLES.TEAM_LEAD && hasPermission(role, PERMISSIONS.PROJECTS_VIEW) &&
      project.leads.some(lead => lead.employee.id === employee?.id && lead.employee.isActive)));
}

export function availableAssignees(people, task) {
  const assigned = new Set(task?.assignees.map(row => row.employee.id));
  return people.filter(person => person.isActive && !assigned.has(person.id));
}

export function assignmentPool(project, manage, leadId, task) {
  const people = manage
    ? [project.manager, ...project.leads.map(row => row.employee), ...project.members.map(row => row.employee)]
    : project.members.filter(row => leadId && row.lead?.id === leadId).map(row => row.employee);
  return availableAssignees(people.filter(Boolean), task);
}

export function assignmentRows(pool, ids, term, results) {
  const selected = pool.filter(person => ids.includes(person.id));
  if (!term) return selected;
  const allowed = new Set(pool.map(person => person.id));
  const matches = results ?? pool.filter(person =>
    (person.fullName + " " + person.employeeCode).toLowerCase().includes(term.toLowerCase()));
  return [...selected, ...matches.filter(person =>
    person.isActive && allowed.has(person.id) && !ids.includes(person.id))];
}
