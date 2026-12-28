import test from "node:test";
import assert from "node:assert/strict";
import { filterRecords, calculationBody, csvText, dailyTotals, manualBody, punchTime } from "./attendanceRecords.js";
import { hasPermission, ROLES, PERMISSIONS } from "../auth/permissions.js";

test("manual entry sends office time with timezone and rejects future punches", () => {
  const now = Date.parse("2026-12-28T04:30:00Z");
  const body = manualBody("EMP1", "2026-12-28", "10:00", now);
  assert.deepEqual(body, { employeeCode: "EMP1", method: "MANUAL", source: "MANUAL", punchedAt: "2026-12-28T10:00:00+05:30" });
  assert.equal(punchTime(body), "10:00:00");
  assert.throws(() => manualBody("EMP1", "2026-12-28", "10:01", now), /future/);
});

test("calculation allows 31 inclusive dates and one optional scope", () => {
  const today = "2026-12-31";
  const range = { from: "2026-12-01", to: today };
  for (const scope of [{}, { employeeId: "E" }, { departmentId: "D" }]) {
    const body = { ...range, ...scope };
    assert.deepEqual(calculationBody(body, today), body);
  }
  assert.throws(() => calculationBody({ ...range, from: "2026-11-30" }, today), /31/);
  assert.throws(() => calculationBody({ ...range, to: "2027-01-01" }, today), /earlier/);
  assert.throws(() => calculationBody({ ...range, employeeId: "E", departmentId: "D" }, today), /department/);
});

test("late arrivals overlap attendance statuses without increasing total", () => {
  const totals = dailyTotals([
    { totalDays: 1, lateDays: 1, counts: { PRESENT: 1 } },
    { totalDays: 1, lateDays: 0, counts: { HALF_DAY: 1 } },
    { totalDays: 0, lateDays: 0, counts: {} },
  ]);
  assert.equal(totals.total, 2);
  assert.equal(totals.late, 1);
  assert.equal(totals.PRESENT, 1);
  assert.equal(totals.HALF_DAY, 1);
  assert.equal(totals.ABSENT, 0);
});

test("CSV flattens employee details and escapes formulas and quotes", () => {
  const csv = csvText([{ employee: { fullName: '=Name, "A"' }, status: "IN_PROGRESS" }], false);
  assert.ok(csv.includes(`"'=Name, ""A"""`));
  assert.ok(csv.includes("In Progress"));
});

test("only admin and HR can write, managers can view, employees use self history", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_VIEW), role !== ROLES.EMPLOYEE);
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_CREATE), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});

test("attendance search and export share filters without generating fallback rows", () => {
  const row = { employee: { employeeCode: "A1" }, status: "PRESENT", lateMinutes: 3 };
  assert.deepEqual(filterRecords([row], " a1 ", "LATE"), [row]);
  assert.deepEqual(filterRecords([row], "", "ABSENT"), []);
  assert.deepEqual(filterRecords([], "", ""), []);
});

test("pending weekly off keeps the last punch separate from checkout across midnight", () => {
  const row = { status: "WEEKLY_OFF", lastPunchTime: "23:10", checkOutTime: "23:10",
    isFinalized: false, shiftEndsAt: "2026-12-29T00:30:00Z" };
  assert.match(csvText([row], false), /"23:10","Pending","29 Dec 2026, 06:00","Running"/);
  assert.match(csvText([{ ...row, isFinalized: true }], false), /"23:10","23:10","29 Dec 2026, 06:00","Finalized"/);
  assert.doesNotMatch(csvText([], true), /Finalized Status/);
});

test("summary uses backend totals independently of daily statuses", () => {
  const result = dailyTotals([
    { totalDays: 2, lateDays: 1, counts: { WEEKLY_OFF: 2 }, finalizedDays: 1, pendingDays: 1, workedMinutes: 330, lateMinutes: 5 },
    { totalDays: 1, lateDays: 0, counts: { PRESENT: 1 }, finalizedDays: 1, pendingDays: 0, workedMinutes: 420, lateMinutes: 0 },
  ]);
  assert.equal(result.pendingDays, 1);
  assert.equal(result.finalizedDays, 2);
  assert.equal(result.workedMinutes, 750);
  assert.equal(result.lateMinutes, 5);
});
