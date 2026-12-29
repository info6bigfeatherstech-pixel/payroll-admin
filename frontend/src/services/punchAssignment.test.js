import test from "node:test";
import assert from "node:assert/strict";
import { punchAssignment } from "./punchAssignment.js";

const night = { startTime: "22:00", endTime: "06:00" };
const day = { startTime: "09:00", endTime: "17:00" };

test("overnight checkout includes midpoint, then moves to day shift", () => {
  assert.equal(punchAssignment("07:30", night, day).previousDay, true);
  assert.equal(punchAssignment("07:31", night, day).shift, day);
  assert.equal(punchAssignment("09:00", night, day).previousDay, false);
});

test("back-to-back shifts share the end minute only", () => {
  const morning = { ...day, startTime: "06:00" };
  assert.equal(punchAssignment("06:00", night, morning).shift, night);
  assert.equal(punchAssignment("06:01", night, morning).shift, morning);
});

test("two-hour cap, missing assignments and consecutive nights", () => {
  assert.equal(punchAssignment("08:00", night, null).previousDay, true);
  assert.equal(punchAssignment("08:01", night, null), null);
  assert.equal(punchAssignment("08:01", night, night).previousDay, false);
  assert.equal(punchAssignment("09:00", null, day).shift, day);
  assert.equal(punchAssignment("09:00", null, null), null);
});
