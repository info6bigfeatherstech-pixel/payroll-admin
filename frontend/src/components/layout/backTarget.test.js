import test from "node:test";
import assert from "node:assert/strict";
import { backTarget } from "./backTarget.js";

test("dashboard cards and nested pages return through browser history", () => {
  assert.equal(backTarget("/attendance", "/", 3, 4), -1);
  assert.equal(backTarget("/projects/42", "/", 3, 5), -1);
  assert.equal(backTarget("/platform/directory", "/platform", 0, 1), -1);
});

test("direct visits and missing history fall back to the role dashboard", () => {
  assert.equal(backTarget("/employees", "/", 4, 4), "/");
  assert.equal(backTarget("/account", "/platform", undefined, undefined), "/platform");
});

test("dashboards hide the return action", () => {
  assert.equal(backTarget("/", "/", 0, 1), null);
  assert.equal(backTarget("/platform/", "/platform", 0, 2), null);
});
