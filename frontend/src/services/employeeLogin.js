import { listAll, teamRequest } from "./team.js";

export async function matchingLogins(email) {
  const address = email.trim().toLowerCase();
  // Users search accepts 80 characters, while an employee email can be longer.
  const users = await listAll("users", (collection, page) => {
    const params = new URLSearchParams({
      linked: "false", isActive: "true", search: address.slice(0, 80), pageSize: 100, page,
    });
    return teamRequest("/" + collection + "?" + params);
  });
  return users.filter(user => user.isActive && user.employee === null &&
    user.email.trim().toLowerCase() === address);
}

export function linkEmployeeLogin(employeeId, userId) {
  return teamRequest("/employees/" + encodeURIComponent(employeeId) + "/login/link", "POST", { userId });
}
