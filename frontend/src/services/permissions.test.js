import test from "node:test";
import assert from "node:assert/strict";
import { canManageIdentity, hasPermission, PERMISSIONS, ROLES } from "../auth/permissions.js";
import { shiftBody } from "./shiftBody.js";

test("manager directory access is read-only and employees have no directory access", () => {
  assert.equal(hasPermission(ROLES.MANAGER, PERMISSIONS.EMPLOYEES_VIEW), true);
  assert.equal(hasPermission(ROLES.EMPLOYEE, PERMISSIONS.EMPLOYEES_VIEW), false);
  for (const permission of [PERMISSIONS.EMPLOYEES_CREATE, PERMISSIONS.EMPLOYEES_EDIT, PERMISSIONS.EMPLOYEES_DELETE]) {
    assert.equal(hasPermission(ROLES.MANAGER, permission), false);
  }
});

test("HR can manage unlinked employees and only standard employee and manager identities", () => {
  assert.equal(canManageIdentity(ROLES.HR, { user: null }), true);
  for (const code of ["ADMIN", "HR", "CUSTOM", "MANAGER", "EMPLOYEE", undefined]) {
    const employee = { user: { role: { code } } };
    assert.equal(canManageIdentity(ROLES.HR, employee), ["EMPLOYEE", "MANAGER"].includes(code));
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
    for (const permission of [PERMISSIONS.SETTINGS_OPERATIONAL_MANAGE, PERMISSIONS.SHIFTS_VIEW, PERMISSIONS.LEAVES_POLICY_MANAGE]) {
      assert.equal(hasPermission(role, permission), true);
    }
  }
});
