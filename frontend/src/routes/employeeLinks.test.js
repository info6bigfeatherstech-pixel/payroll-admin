import test from "node:test";
import assert from "node:assert/strict";
import { employeeListPath, employeeStatus } from "./employeeLinks.js";

test("employee card links select the matching directory status", () => {
  for (const active of [true, false]) {
    const url = new URL(employeeListPath(active), "https://example.test");
    assert.equal(url.pathname, "/employees");
    assert.equal(employeeStatus(url.searchParams), String(active));
  }
  assert.equal(employeeStatus(new URLSearchParams()), "");
  assert.equal(employeeStatus(new URLSearchParams("isActive=unknown")), "");
});
