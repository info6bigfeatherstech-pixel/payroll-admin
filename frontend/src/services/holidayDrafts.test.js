import test from "node:test";
import assert from "node:assert/strict";
import { draftError, filterDrafts, scopes } from "./holidayDrafts.js";
import { hasPermission, PERMISSIONS, ROLES } from "../auth/permissions.js";
import { csvText, dailyTotals, filterRecords, statuses } from "./attendanceRecords.js";
import { formatDay } from "./attendanceData.js";

const row = { name: "Winter break", from: "2026-12-31", to: "2027-01-02", scope: scopes[0], category: "Company Holiday", pay: "Paid", targets: [] };

test("holiday permissions separate readers, editors and platform", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(hasPermission(role, PERMISSIONS.HOLIDAYS_VIEW), role !== ROLES.PLATFORM_ADMIN);
    assert.equal(hasPermission(role, PERMISSIONS.HOLIDAYS_MANAGE), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});

test("drafts require a name, ordered dates and applicable recipients", () => {
  assert.equal(draftError(row), "");
  for (const change of [{ name: " " }, { to: "" }, { from: "2027-01-03" }, { scope: scopes[1] }, { scope: scopes[2] }]) {
    assert.ok(draftError({ ...row, ...change }));
  }
  assert.equal(draftError({ ...row, scope: scopes[1], targets: [{ id: "a" }] }), "");
});

test("filters match intersecting dates and year boundaries", () => {
  const find = filters => filterDrafts([row], { search: "WINTER", ...filters });
  assert.deepEqual(find({ year: "2027", from: row.to, category: row.category }), [row]);
  for (const filter of [{ year: "2025" }, { pay: "Unpaid" }, { scope: scopes[1] }, { to: "2026-12-30" }, { search: "summer" }]) {
    assert.deepEqual(find(filter), []);
  }
});

test("attendance displays and exports only actual holiday records", () => {
  const holiday = { date: row.from, status: "HOLIDAY" };
  assert.ok(statuses.includes(holiday.status));
  assert.equal(formatDay(holiday).status, "Holiday");
  assert.equal(dailyTotals([{ totalDays: 1, lateDays: 0, counts: { HOLIDAY: 1 } }]).HOLIDAY, 1);
  assert.deepEqual(filterRecords([holiday, { status: "ABSENT" }], "", "HOLIDAY"), [holiday]);
  assert.match(csvText([holiday], false, "Asia/Kolkata"), /"Holiday"/);
});
