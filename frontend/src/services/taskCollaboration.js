import { ROLES, taskScopes, canChangeTask } from "../auth/permissions.js";

export function collaborationAccess(workspace, task, project) {
  const { role, user, employee } = workspace;
  const visible = Boolean(user?.id && taskScopes(role).length);
  const writable = visible && task.status !== "CANCELLED";
  const own = employee?.id && task.assignees.find(row => row.employee?.id === employee.id);
  const checklist = writable && Boolean([ROLES.SUPER_ADMIN, ROLES.HR].includes(role) ||
    task.createdBy?.id === user.id || own);
  const proof = checklist && [task.status, own?.status].some(status => ["IN_PROGRESS", "BLOCKED", "DONE"].includes(status));
  return { visible, comment: writable, checklist, proof,
    remove: record => writable && (record.createdBy?.id === user.id || canChangeTask(workspace, task, project)) };
}

export function safeProof(value) {
  if (!value || value.length > 1000 || !/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname && !url.username && !url.password);
  } catch {
    return false;
  }
}

export function collaborationIssue({ title, body, url, label, isDone }, kind) {
  if (kind === "comments") return !body?.trim() || body.trim().length > 2000 ? "Enter a comment of 1–2000 characters." : "";
  if (kind === "proofs") {
    if (!safeProof(url?.trim())) return "Enter an HTTP or HTTPS link without credentials (maximum 1000 characters).";
    return label?.trim().length > 160 ? "Use at most 160 characters for the label." : "";
  }
  if (isDone !== undefined && typeof isDone !== "boolean") return "Invalid completion state.";
  if (title === undefined && isDone !== undefined) return "";
  return !title?.trim() || title.trim().length > 200 ? "Enter a checklist title of 1–200 characters." : "";
}
