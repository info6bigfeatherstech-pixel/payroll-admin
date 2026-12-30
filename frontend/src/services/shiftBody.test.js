import test from "node:test";
import assert from "node:assert/strict";
import { shiftBody } from "./shiftBody.js";
import { hasPermission, ROLES, PERMISSIONS } from "../auth/permissions.js";

function shift(overrides = {}) {
  const form = new FormData();
  const input = { name: " Night ", code: "nt", startTime: "22:00", endTime: "06:00",
    graceMinutes: "10", breakMinutes: "30", description: "", ...overrides };
  for (const [key, value] of Object.entries(input)) form.set(key, value);
  return form;
}

test("overnight shift uses numeric minutes and weekday indexes", () => {
  const form = shift();
  form.append("weeklyOffDays", "0");
  form.append("weeklyOffDays", "6");
  assert.deepEqual(shiftBody(form), {
    name: "Night", code: "NT", startTime: "22:00", endTime: "06:00",
    description: null, graceMinutes: 10, breakMinutes: 30, weeklyOffDays: [0, 6],
  });
});

test("rejects equal times, breaks covering the entire shift and no working days", () => {
  assert.throws(() => shiftBody(shift({ endTime: "22:00" })), /different/);
  assert.throws(() => shiftBody(shift({ startTime: "23:45", endTime: "00:15" })), /shorter/);
  const form = shift();
  for (let day = 0; day < 7; day++) form.append("weeklyOffDays", String(day));
  assert.throws(() => shiftBody(form), /working day/);
});

test("shift access matches the backend roles", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(hasPermission(role, PERMISSIONS.SHIFTS_VIEW), [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER].includes(role));
    assert.equal(hasPermission(role, PERMISSIONS.SHIFTS_MANAGE), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});
