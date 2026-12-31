export const statuses = { TODO: "Pending", IN_PROGRESS: "In Progress", BLOCKED: "Blocked", DONE: "Completed", CANCELLED: "Cancelled" };
export const priorities = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };

export function assigneeNames(task) {
  return task.assignees.map(row => row.employee?.fullName).filter(Boolean).join(", ") || "Unassigned";
}