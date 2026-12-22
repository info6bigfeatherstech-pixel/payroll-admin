export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  HR: "hr",
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: "Super Admin",
  [ROLES.HR]: "HR",
});

export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: "dashboard.view",

  EMPLOYEES_VIEW: "employees.view",
  EMPLOYEES_CREATE: "employees.create",
  EMPLOYEES_EDIT: "employees.edit",
  EMPLOYEES_DELETE: "employees.delete",
  EMPLOYEE_COMPENSATION_VIEW: "employees.compensation.view",
  EMPLOYEE_COMPENSATION_EDIT: "employees.compensation.edit",

  ATTENDANCE_VIEW: "attendance.view",
  ATTENDANCE_CORRECT: "attendance.correct",
  ATTENDANCE_EXPORT: "attendance.export",

  TASKS_VIEW: "tasks.view",
  TASKS_CREATE: "tasks.create",
  TASKS_EDIT: "tasks.edit",
  TASKS_DELETE: "tasks.delete",
  TASKS_STATUS_UPDATE: "tasks.status.update",

  LEAVES_VIEW: "leaves.view",
  LEAVES_CREATE: "leaves.create",
  LEAVES_APPROVE: "leaves.approve",
  LEAVES_REJECT: "leaves.reject",

  PAYROLL_VIEW: "payroll.view",
  PAYROLL_PROCESS: "payroll.process",
  PAYROLL_EXPORT: "payroll.export",
  SALARY_RECORDS_VIEW: "salary_records.view",
  SALARY_RECORDS_EXPORT: "salary_records.export",

  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  SETTINGS_VIEW: "settings.view",
  SETTINGS_EDIT: "settings.edit",
});

const allPermissions = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.freeze(allPermissions),

  // HR defaults cover people operations. Compensation and finance screens
  // remain restricted until those access rules are explicitly approved.
  [ROLES.HR]: Object.freeze([
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.EMPLOYEES_VIEW,
    PERMISSIONS.EMPLOYEES_CREATE,
    PERMISSIONS.EMPLOYEES_EDIT,
    PERMISSIONS.ATTENDANCE_VIEW,
    PERMISSIONS.ATTENDANCE_CORRECT,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_EDIT,
    PERMISSIONS.TASKS_STATUS_UPDATE,
    PERMISSIONS.LEAVES_VIEW,
    PERMISSIONS.LEAVES_APPROVE,
    PERMISSIONS.LEAVES_REJECT,
  ]),
});

export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}
