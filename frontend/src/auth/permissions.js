export const ROLES = Object.freeze({
  SUPER_ADMIN: "super_admin",
  PLATFORM_ADMIN: "platform_admin",
  HR: "hr",
  MANAGER: "manager",
  EMPLOYEE: "employee",
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: "Company Admin",
  [ROLES.PLATFORM_ADMIN]: "Platform Admin",
  [ROLES.HR]: "HR",
  [ROLES.MANAGER]: "Manager",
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
  ATTENDANCE_VIEW: "attendance.view",
  ATTENDANCE_CREATE: "attendance.create",
  ATTENDANCE_CORRECT: "attendance.correct",
  ATTENDANCE_EXPORT: "attendance.export",
  EMPLOYEE_SELF_ATTENDANCE_VIEW: "employee.self.attendance.view",
  EMPLOYEE_SELF_ATTENDANCE_CORRECTION_REQUEST: "employee.self.attendance.correction.request",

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
  SETTINGS_OPERATIONAL_MANAGE: "settings.operational.manage",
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
    PERMISSIONS.ACCESS_VIEW,
    PERMISSIONS.DASHBOARD_VIEW,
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
    PERMISSIONS.SETTINGS_OPERATIONAL_MANAGE,
  ]),

  [ROLES.MANAGER]: Object.freeze([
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
    PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_STATUS_UPDATE,
    PERMISSIONS.EMPLOYEE_SELF_TASKS_COMMENT,
    PERMISSIONS.EMPLOYEE_SELF_PROFILE_VIEW,
    PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW,
  ]),

  // Employee permissions are scoped to the signed-in employee's own record.
  [ROLES.EMPLOYEE]: Object.freeze([
    PERMISSIONS.DASHBOARD_VIEW,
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

export function canManageIdentity(role, employee) {
  return role === ROLES.SUPER_ADMIN || (role === ROLES.HR &&
    (!employee?.user || ["EMPLOYEE", "MANAGER"].includes(employee.user.role?.code)));
}

export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}
