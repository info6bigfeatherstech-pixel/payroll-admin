import test from "node:test";
import assert from "node:assert/strict";
import { canAssignLoginRole, canManageIdentity, getPermissionsForRole, hasPermission, PERMISSIONS, PLATFORM_PERMISSIONS, ROLE_LABELS, ROLES } from "../auth/permissions.js";
import { workspaceIdentity } from "../context/workspaceIdentity.js";
import { shiftBody } from "./shiftBody.js";

test("backend role codes determine workspace identity and linked employee eligibility", () => {
  const company = { id: "company" };
  assert.equal(ROLES.SUPER_ADMIN, "super_admin");
  assert.equal(ROLE_LABELS[ROLES.SUPER_ADMIN], "Company Admin");
  assert.equal(ROLE_LABELS[ROLES.PLATFORM_ADMIN], "Platform Admin");
  for (const [code, role] of Object.entries({
    PLATFORM_ADMIN: ROLES.PLATFORM_ADMIN, ADMIN: ROLES.SUPER_ADMIN,
    HR: ROLES.HR, MANAGER: ROLES.MANAGER, TEAM_LEAD: ROLES.TEAM_LEAD, EMPLOYEE: ROLES.EMPLOYEE,
  })) {
    const platform = code === "PLATFORM_ADMIN";
    const user = { role: { code }, company: platform ? null : company };
    assert.deepEqual(workspaceIdentity(user), {
      role, isPlatformAdmin: platform, isCompanyAdmin: code === "ADMIN",
      company: user.company, loadLinkedEmployee: ["MANAGER", "TEAM_LEAD", "EMPLOYEE"].includes(code),
    });
    assert.equal(workspaceIdentity({ ...user, mustChangePassword: true }).loadLinkedEmployee, false);
  }
  assert.equal(workspaceIdentity({ role: { code: "SUPER_ADMIN" } }).role, undefined);
});

test("Team Lead has scoped task and personal access and can be assigned by Admin and HR", () => {
  assert.equal(ROLE_LABELS[ROLES.TEAM_LEAD], "Team Lead");
  assert.deepEqual(getPermissionsForRole("team_lead"), [
    "holidays.view",
    "settings.view",
    "employee.self.tasks.view",
    "dashboard.view", "projects.view", "employee.self.profile.view", "employee.self.attendance.view",
    "employee.self.leaves.view", "employee.self.leaves.create", "employee.self.leaves.cancel",
  ]);
  for (const role of Object.values(ROLES)) {
    assert.equal(canAssignLoginRole(role, "TEAM_LEAD"), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
    assert.equal(canAssignLoginRole(role, "PLATFORM_ADMIN"), false);
  }
});

test("platform and company administrators have disjoint permission sets", () => {
  const platform = Object.values(PLATFORM_PERMISSIONS);
  assert.deepEqual(platform, ["platform.dashboard.view", "companies.view", "companies.create", "companies.edit"]);
  assert.deepEqual(getPermissionsForRole(ROLES.PLATFORM_ADMIN), platform);
  assert.equal(Object.keys(PERMISSIONS).length, 57);
  assert.deepEqual(getPermissionsForRole(ROLES.SUPER_ADMIN), Object.values(PERMISSIONS));
  for (const permission of Object.values(PERMISSIONS)) {
    assert.equal(hasPermission(ROLES.PLATFORM_ADMIN, permission), false);
  }
  for (const role of [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE]) {
    for (const permission of platform) assert.equal(hasPermission(role, permission), false);
  }
  assert.equal(canManageIdentity(ROLES.PLATFORM_ADMIN, { user: null }), false);
});

test("HR, manager and employee retain their complete company permission lists", () => {
  const expected = {
    hr: [
      "holidays.view", "holidays.manage",
      "access.view", "dashboard.view", "projects.view", "projects.manage", "employees.view",
      "employees.create", "employees.edit", "employees.delete",
      "employees.documents.manage", "shifts.view", "shifts.manage",
      "attendance.view", "months.manage", "attendance.create", "attendance.correct",
      "tasks.view", "tasks.create", "tasks.edit",
      "tasks.delete", "tasks.status.update", "leaves.view",
      "leaves.approve", "leaves.reject", "leaves.create",
      "leaves.cancel", "leaves.balance.adjust", "leaves.policy.manage",
      "payroll.view", "payroll.process", "payroll.export",
      "salary_records.view", "salary_records.export", "reports.view",
      "reports.export", "settings.view", "settings.edit",
    ],
    manager: [
      "holidays.view",
      "settings.view",
      "leaves.view", "leaves.approve", "leaves.reject",
      "employee.self.leaves.view", "employee.self.leaves.create", "employee.self.leaves.cancel",
      "employees.view", "attendance.view", "shifts.view",
      "dashboard.view", "projects.view", "projects.manage", "employee.self.team.view", "employee.self.tasks.view",
      "employee.self.tasks.status.update", "employee.self.tasks.comment", "employee.self.profile.view",
      "employee.self.attendance.view",
    ],
    employee: [
      "holidays.view",
      "settings.view",
      "dashboard.view", "projects.view", "employee.self.profile.view", "employee.self.profile.edit",
      "employee.self.attendance.view", "employee.self.attendance.correction.request", "employee.self.tasks.view",
      "employee.self.tasks.status.update", "employee.self.tasks.comment", "employee.self.leaves.view",
      "employee.self.leaves.create", "employee.self.leaves.cancel", "employee.self.payslips.view",
      "employee.self.documents.view", "employee.self.documents.upload", "employee.self.notifications.view",
    ],
  };
  for (const [role, permissions] of Object.entries(expected)) {
    assert.deepEqual(getPermissionsForRole(role), permissions);
  }
});

test("HR retains the shared employee and department deactivation permission", () => {
  assert.equal(PERMISSIONS.EMPLOYEES_DELETE, "employees.delete");
  assert.equal(hasPermission(ROLES.HR, PERMISSIONS.EMPLOYEES_DELETE), true);
});

test("manager directory access is read-only and employees have no directory access", () => {
  assert.equal(hasPermission(ROLES.MANAGER, PERMISSIONS.EMPLOYEES_VIEW), true);
  assert.equal(hasPermission(ROLES.EMPLOYEE, PERMISSIONS.EMPLOYEES_VIEW), false);
  for (const permission of [PERMISSIONS.EMPLOYEES_CREATE, PERMISSIONS.EMPLOYEES_EDIT, PERMISSIONS.EMPLOYEES_DELETE]) {
    assert.equal(hasPermission(ROLES.MANAGER, permission), false);
  }
});

test("HR can manage unlinked employees and employee, team lead and manager identities", () => {
  assert.equal(canManageIdentity(ROLES.HR, { user: null }), true);
  for (const code of ["ADMIN", "HR", "CUSTOM", "MANAGER", "TEAM_LEAD", "EMPLOYEE", undefined]) {
    const employee = { user: { role: { code } } };
    assert.equal(canManageIdentity(ROLES.HR, employee), ["EMPLOYEE", "TEAM_LEAD", "MANAGER"].includes(code));
    assert.equal(canManageIdentity(ROLES.SUPER_ADMIN, employee), true);
    assert.equal(canManageIdentity(ROLES.MANAGER, employee), false);
  }
});

test("locked shift updates omit all schedule fields", () => {
  const form = new FormData();
  form.set("name", "General");
  form.set("description", "");
  form.set("code", "gen");
  form.set("startTime", "10:00");
  form.set("weeklyOffDays", "0");
  assert.deepEqual(shiftBody(form, true), { name: "General", code: "GEN", description: null });
});

test("admin and HR can submit, review and cancel management leave requests", () => {
  for (const role of [ROLES.SUPER_ADMIN, ROLES.HR]) {
    for (const key of ["VIEW", "CREATE", "APPROVE", "REJECT", "CANCEL"]) {
      assert.equal(hasPermission(role, PERMISSIONS["LEAVES_" + key]), true);
    }
  }
  assert.equal(hasPermission(ROLES.EMPLOYEE, PERMISSIONS.LEAVES_CANCEL), false);
});

test("only admin and HR manage leave types and yearly balances", () => {
  for (const role of Object.values(ROLES)) {
    const allowed = [ROLES.SUPER_ADMIN, ROLES.HR].includes(role);
    assert.equal(hasPermission(role, PERMISSIONS.LEAVES_POLICY_MANAGE), allowed);
    assert.equal(hasPermission(role, PERMISSIONS.LEAVES_BALANCE_ADJUST), allowed);
  }
});

test("managers can review team leave and manage personal leave without HR controls", () => {
  for (const key of ["LEAVES_VIEW", "LEAVES_APPROVE", "LEAVES_REJECT", "EMPLOYEE_SELF_LEAVES_VIEW",
    "EMPLOYEE_SELF_LEAVES_CREATE", "EMPLOYEE_SELF_LEAVES_CANCEL"]) {
    assert.equal(hasPermission(ROLES.MANAGER, PERMISSIONS[key]), true);
  }
  for (const key of ["LEAVES_CREATE", "LEAVES_CANCEL", "LEAVES_POLICY_MANAGE", "LEAVES_BALANCE_ADJUST"]) {
    assert.equal(hasPermission(ROLES.MANAGER, PERMISSIONS[key]), false);
  }
  assert.equal(hasPermission(ROLES.EMPLOYEE, PERMISSIONS.LEAVES_VIEW), false);
});

test("team navigation stays available to managers and hidden for employees", () => {
  assert.equal(hasPermission(ROLES.MANAGER, PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW), true);
  assert.equal(hasPermission(ROLES.EMPLOYEE, PERMISSIONS.EMPLOYEE_SELF_TEAM_VIEW), false);
});

test("admin and HR can open shift and leave type settings", () => {
  for (const role of [ROLES.SUPER_ADMIN, ROLES.HR]) {
    for (const permission of [PERMISSIONS.SETTINGS_EDIT, PERMISSIONS.SHIFTS_VIEW, PERMISSIONS.LEAVES_POLICY_MANAGE]) {
      assert.equal(hasPermission(role, permission), true);
    }
  }
});
