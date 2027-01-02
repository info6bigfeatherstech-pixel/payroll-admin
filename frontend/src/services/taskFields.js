export const statuses = { TODO: "To Do", IN_PROGRESS: "In Progress", BLOCKED: "Blocked", DONE: "Done", CANCELLED: "Cancelled" };
export const priorities = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };

export const progressStatuses = ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"];

export function progressIssue(status, value) {
  if (!progressStatuses.includes(status)) return "Select a valid status.";
  if (!/^\d+$/.test(String(value)) || Number(value) > 100) return "Enter a whole percentage from 0 to 100.";
}
