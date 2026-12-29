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
