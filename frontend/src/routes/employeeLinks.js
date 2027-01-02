export function employeeListPath(active) {
  return "/employees?isActive=" + active;
}

export function employeeStatus(params) {
  const value = params.get("isActive");
  return value === "true" || value === "false" ? value : "";
}
