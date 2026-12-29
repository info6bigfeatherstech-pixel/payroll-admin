import test from "node:test";
import assert from "node:assert/strict";
import { directReports } from "./directReports.js";

test("team follows the reporting relationship across departments", () => {
  const people = [
    { id: "manager", isActive: true, department: "A" },
    { id: "peer", isActive: true, department: "A", reportingManager: { id: "other" } },
    { id: "local", isActive: true, department: "A", reportingManager: { id: "manager" } },
    { id: "remote", isActive: true, department: "B", reportingManager: { id: "manager" } },
    { id: "inactive", isActive: false, reportingManager: { id: "manager" } },
  ];
  assert.deepEqual(directReports(people, "manager").map(person => person.id), ["local", "remote"]);
  assert.deepEqual(directReports(people, undefined), []);
  assert.deepEqual(directReports(people, "unassigned"), []);
});
