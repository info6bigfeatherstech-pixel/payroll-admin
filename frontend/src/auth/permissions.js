export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  PLATFORM_ADMIN: "platform_admin",
  HR: "hr",
  MANAGER: "manager",
  TEAM_LEAD: "team_lead",
  EMPLOYEE: "employee",
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: "Company Admin",
  [ROLES.PLATFORM_ADMIN]: "Platform Admin",
  [ROLES.HR]: "HR",
  [ROLES.MANAGER]: "Manager",
  [ROLES.TEAM_LEAD]: "Team Lead",
  [ROLES.EMPLOYEE]: "Employee",
});

export const PERMISSIONS = Object.freeze({
  ACCESS_VIEW: "access.view",
  ACCESS_MANAGE: "access.manage",
  DASHBOARD_VIEW: "dashboard.view",

  EMPLOYEES_VIEW: "employees.view",
  EMPLOYEES_CREATE: "employees.create",
  EMPLOYEES_EDIT: "employees.edit",
  EMPLOYEES_DELETE: "employees.delete",
  EMPLOYEE_COMPENSATION_VIEW: "employees.compensation.view",
  EMPLOYEE_COMPENSATION_EDIT: "employees.compensation.edit",
  EMPLOYEES_DOCUMENTS_MANAGE: "employees.documents.manage",
  EMPLOYEE_SELF_PROFILE_VIEW: "employee.self.profile.view",
  EMPLOYEE_SELF_PROFILE_EDIT: "employee.self.profile.edit",

  SHIFTS_VIEW: "shifts.view",
  SHIFTS_MANAGE: "shifts.manage",
  MONTHS_MANAGE: "months.manage",
  HOLIDAYS_VIEW: "holidays.view",
  HOLIDAYS_MANAGE: "holidays.manage",
  ATTENDANCE_VIEW: "attendance.view",
  ATTENDANCE_CREATE: "attendance.create",
  ATTENDANCE_CORRECT: "attendance.correct",
  ATTENDANCE_EXPORT: "attendance.export",
  EMPLOYEE_SELF_ATTENDANCE_VIEW: "employee.self.attendance.view",
  EMPLOYEE_SELF_ATTENDANCE_CORRECTION_REQUEST: "employee.self.attendance.correction.request",

  PROJECTS_VIEW: "projects.view",
  PROJECTS_MANAGE: "projects.manage",
  TASKS_VIEW: "tasks.view",
  TASKS_CREATE: "tasks.create",
  TASKS_EDIT: "tasks.edit",
  TASKS_DELETE: "tasks.delete",
  TASKS_STATUS_UPDATE: "tasks.status.update",
  EMPLOYEE_SELF_TASKS_VIEW: "employee.self.tasks.view",
  EMPLOYEE_SELF_TASKS_STATUS_UPDATE: "employee.self.tasks.status.update",
  EMPLOYEE_SELF_TASKS_COMMENT: "employee.self.tasks.comment",
  EMPLOYEE_SELF_TEAM_VIEW: "employee.self.team.view",

  LEAVES_VIEW: "leaves.view",
  LEAVES_CREATE: "leaves.create",
  LEAVES_CANCEL: "leaves.cancel",
  LEAVES_APPROVE: "leaves.approve",
  LEAVES_REJECT: "leaves.reject",
  LEAVES_BALANCE_ADJUST: "leaves.balance.adjust",
  LEAVES_POLICY_MANAGE: "leaves.policy.manage",
  EMPLOYEE_SELF_LEAVES_VIEW: "employee.self.leaves.view",
  EMPLOYEE_SELF_LEAVES_CREATE: "employee.self.leaves.create",
  EMPLOYEE_SELF_LEAVES_CANCEL: "employee.self.leaves.cancel",

  PAYROLL_VIEW: "payroll.view",
  PAYROLL_PROCESS: "payroll.process",
  PAYROLL_EXPORT: "payroll.export",
  SALARY_RECORDS_VIEW: "salary_records.view",
  SALARY_RECORDS_EXPORT: "salary_records.export",
  EMPLOYEE_SELF_PAYSLIPS_VIEW: "employee.self.payslips.view",

  EMPLOYEE_SELF_DOCUMENTS_VIEW: "employee.self.documents.view",
  EMPLOYEE_SELF_DOCUMENTS_UPLOAD: "employee.self.documents.upload",
  EMPLOYEE_SELF_NOTIFICATIONS_VIEW: "employee.self.notifications.view",

  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  SETTINGS_VIEW: "settings.view",
  SETTINGS_EDIT: "settings.edit",
});

export const PLATFORM_PERMISSIONS = Object.freeze({
  PLATFORM_DASHBOARD_VIEW: "platform.dashboard.view",
  COMPANIES_VIEW: "companies.view",
  COMPANIES_CREATE: "companies.create",
  COMPANIES_EDIT: "companies.edit",
});

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.freeze(Object.values(PERMISSIONS)),
  [ROLES.PLATFORM_ADMIN]: Object.freeze(Object.values(PLATFORM_PERMISSIONS)),

  // HR manages people operations and payroll processing.
  [ROLES.HR]: Object.freeze([
    PERMISSIONS.HOLIDAYS_VIEW,
    PERMISSIONS.HOLIDAYS_MANAGE,
    PERMISSIONS.ACCESS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.PROJECTS_MANAGE,
    PERMISSIONS.EMPLOYEES_VIEW,
    PERMISSIONS.EMPLOYEES_CREATE,
    PERMISSIONS.EMPLOYEES_EDIT,
    PERMISSIONS.EMPLOYEES_DELETE,
    PERMISSIONS.EMPLOYEES_DOCUMENTS_MANAGE,
    PERMISSIONS.SHIFTS_VIEW,
    PERMISSIONS.SHIFTS_MANAGE,
    PERMISSIONS.ATTENDANCE_VIEW,
    PERMISSIONS.MONTHS_MANAGE,
    PERMISSIONS.ATTENDANCE_CREATE,
    PERMISSIONS.ATTENDANCE_CORRECT,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.TASKS_CREATE,
    PERMISSIONS.TASKS_EDIT,
    PERMISSIONS.TASKS_DELETE,
    PERMISSIONS.TASKS_STATUS_UPDATE,
    PERMISSIONS.LEAVES_VIEW,
    PERMISSIONS.LEAVES_APPROVE,
    PERMISSIONS.LEAVES_REJECT,
    PERMISSIONS.LEAVES_CREATE,
    PERMISSIONS.LEAVES_CANCEL,
    PERMISSIONS.LEAVES_BALANCE_ADJUST,
    PERMISSIONS.LEAVES_POLICY_MANAGE,
    PERMISSIONS.PAYROLL_VIEW,
    PERMISSIONS.PAYROLL_PROCESS,
    PERMISSIONS.PAYROLL_EXPORT,
    PERMISSIONS.SALARY_RECORDS_VIEW,
    PERMISSIONS.SALARY_RECORDS_EXPORT,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_EDIT,
  ]),

  [ROLES.MANAGER]: Object.freeze([
    PERMISSIONS.HOLIDAYS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.LEAVES_VIEW,
    PERMISSIONS.LEAVES_APPROVE,
    PERMISSIONS.LEAVES_REJECT,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CREATE,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CANCEL,
    PERMISSIONS.EMPLOYEES_VIEW,
    PERMISSIONS.ATTENDANCE_VIEW,
    PERMISSIONS.SHIFTS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.PROJECTS_MANAGE,
    PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_STATUS_UPDATE,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_COMMENT,
    PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW,
  ]),

  // Employee permissions are scoped to the signed-in employee's own record.
  [ROLES.TEAM_LEAD]: Object.freeze([
    PERMISSIONS.HOLIDAYS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CREATE,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CANCEL,
  ]),
  [ROLES.EMPLOYEE]: Object.freeze([
    PERMISSIONS.HOLIDAYS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PROJECTS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_PROFILE_EDIT,
    PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_CORRECTION_REQUEST,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_STATUS_UPDATE,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_COMMENT,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CREATE,
    PERMISSIONS.EMPLOYEE_SELF_LEAVES_CANCEL,
    PERMISSIONS.EMPLOYEE_SELF_PAYSLIPS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_DOCUMENTS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_DOCUMENTS_UPLOAD,
    PERMISSIONS.EMPLOYEE_SELF_NOTIFICATIONS_VIEW,
  ]),
});

export function canAssignLoginRole(role, code) {
  return Boolean(code) && code !== "PLATFORM_ADMIN" && (role === ROLES.SUPER_ADMIN ||
    (role === ROLES.HR && ["EMPLOYEE", "TEAM_LEAD", "MANAGER"].includes(code)));
}

export function canManageIdentity(role, employee) {
  return role === ROLES.SUPER_ADMIN || (role === ROLES.HR &&
    (!employee?.user || canAssignLoginRole(role, employee.user.role?.code)));
}

export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

export function taskPermission(role) {
  return hasPermission(role, PERMISSIONS.TASKS_VIEW) ? PERMISSIONS.TASKS_VIEW : PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW;
}

export function canViewTeamTasks(role) {
  return hasPermission(role, PERMISSIONS.TASKS_VIEW) || [ROLES.MANAGER, ROLES.TEAM_LEAD].includes(role);
}

export function canChangeTask({ role, user, employee }, task, project) {
  if (!hasPermission(role, taskPermission(role)) || task.status === "CANCELLED") return false;
  return hasPermission(role, PERMISSIONS.TASKS_EDIT) || Boolean(user?.id && task.createdBy?.id === user.id) ||
    Boolean(role === ROLES.MANAGER && employee?.id && project?.id === task.project?.id && project?.manager?.id === employee.id);
}

export function taskScopes(role) {
  if (hasPermission(role, PERMISSIONS.TASKS_CREATE)) return ["USERS", "PERSONAL", "TEAM", "DEPARTMENT"];
  if (!hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW)) return [];
  return canViewTeamTasks(role) ? ["PERSONAL", "USERS", "TEAM"] : ["PERSONAL"];
}
