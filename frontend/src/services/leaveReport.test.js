import test from "node:test";
import assert from "node:assert/strict";
import { leaveCsv, reportRows } from "./leaveReport.js";

const request = {
  id: "request", employee: { fullName: '=Name, "A"', employeeCode: "EMP1", department: { id: "d", name: "Sales" } },
  leaveType: { id: "cl", name: "Casual", isPaid: true }, status: "APPROVED", days: 0.5,
  dayPart: "FIRST_HALF", from: "2026-12-10", to: "2026-12-10", reason: "private reason", decisionNote: "private note",
};

test("leave report combines employee, department, type and status filters", () => {
  const rows = [request, { ...request, status: "PENDING" }, { ...request, employee: { fullName: "Joe" } }];
  const filters = { search: " emp1 ", department: "d", type: "cl", status: "APPROVED" };
  assert.deepEqual(reportRows(rows, filters), [request]);
  for (const key of Object.keys(filters)) assert.deepEqual(reportRows(rows, { ...filters, [key]: "other" }), []);
  assert.equal(reportRows(rows, { search: "" }).length, 3);
});

test("leave CSV preserves fractional days, escapes cells and excludes private notes", () => {
  const csv = leaveCsv([request]);
  assert.ok(csv.includes(`"'=Name, ""A"""`));
  assert.match(csv, /"First Half","0.5","Approved"/);
  assert.doesNotMatch(csv, /private/);
});
