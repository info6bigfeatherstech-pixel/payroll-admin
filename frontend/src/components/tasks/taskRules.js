import { priorities } from "../../services/taskFields.js";
import { ROLES, taskScopes } from "../../auth/permissions.js";
import { canAssignProjectTask } from "../projects/projectRules.js";

export function assignment(assignScope, projectId = "") {
  return { assignScope, projectId, departmentId: "", assigneeIds: [] };
}

export function teamRecipients(project, role, employee) {
  if (!project || !canAssignProjectTask(role, employee, project)) return [];
  const rows = role === ROLES.TEAM_LEAD
    ? project.members.filter(row => row.lead?.id === employee.id)
    : [...project.leads, ...project.members];
  return rows.map(row => row.employee).filter(person => person.isActive);
}

export function selectionIssue(ids, people, limit = 50) {
  if (!ids.length) return "Select at least one employee.";
  if (ids.length > limit) return "A task can have at most 50 assignees.";
  if (new Set(ids).size !== ids.length) return "Select each employee only once.";
  if (ids.some(id => !people.some(person => person.isActive && person.id === id))) {
    return "Remove inactive or ineligible employees and try again.";
  }
}

function validDate(value) {
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export function creation(values, { role, employee, project, people, departments }) {
  const { assignScope, projectId, departmentId, assigneeIds, priority, startDate, dueDate } = values;
  const title = values.title.trim().replace(/\s+/g, " ");
  const description = values.description.trim();
  const body = { title, priority, assignScope };
  if (title.length < 2 || title.length > 160) return { error: "Enter a title between 2 and 160 characters." };
  if (description.length > 4000) return { error: "Description must be at most 4000 characters." };
  if (description) body.description = description;
  if (!Object.hasOwn(priorities, priority)) return { error: "Select a priority." };
  if ((startDate && !validDate(startDate)) || (dueDate && !validDate(dueDate))) return { error: "Enter valid dates." };
  if (startDate && dueDate && dueDate < startDate) return { error: "Due date cannot be before the start date." };
  if (startDate) body.startDate = startDate;
  if (dueDate) body.dueDate = dueDate;
  const scopes = taskScopes(role);
  if (!scopes.includes(assignScope)) return { error: "You cannot use this assignment type." };
  if (assignScope === "PERSONAL") {
    if (!employee?.isActive) return { error: "Personal tasks require a linked active employee." };
  } else if (assignScope === "DEPARTMENT") {
    if (!departments.some(d => d.id === departmentId && d.isActive)) return { error: "Select an active department." };
    body.departmentId = departmentId;
  } else {
    if (projectId || assignScope === "TEAM" || !scopes.includes("DEPARTMENT")) {
      if (!projectId || project?.id !== projectId || !canAssignProjectTask(role, employee, project)) {
        return { error: "Select an eligible active project." };
      }
      body.projectId = projectId;
    }
    if (assignScope === "USERS") {
      const error = selectionIssue(assigneeIds, people);
      if (error) return { error };
      body.assigneeIds = assigneeIds;
    } else {
      const count = teamRecipients(project, role, employee).length;
      if (!count || count > 50) return { error: "The team must have 1 to 50 active recipients." };
    }
  }
  return { body };
}

export async function submitOnce(lock, send, success) {
  if (lock.current) return;
  lock.current = true;
  try {
    const result = await send();
    if (!result.error) success(result.data);
    return result.error;
  } finally {
    lock.current = false;
  }
}