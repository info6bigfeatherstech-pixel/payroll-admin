import test from "node:test";
import assert from "node:assert/strict";
import { loginCredentials } from "./loginCredentials.js";

const fields = { email: { value: " user@example.org " }, password: { value: " keep spaces " } };
const expected = { email: "user@example.org", password: " keep spaces " };

test("company login normalizes the code and accepts both length limits", () => {
  for (const value of [" ab ", " team_42 ", "a".repeat(50)]) {
    assert.deepEqual(loginCredentials({ ...fields, companyCode: { value } }, true),
      { ...expected, companyCode: value.trim().toUpperCase() });
  }
});

test("company login rejects missing, malformed and oversized codes", () => {
  for (const value of ["", "  ", "A", "_AB", "1AB", "A B", "A-B", "A".repeat(51)]) {
    assert.throws(() => loginCredentials({ ...fields, companyCode: { value } }, true), /company code/i);
  }
});

test("platform login omits companyCode even with a previous company value", () => {
  assert.deepEqual(loginCredentials(fields, false), expected);
  assert.deepEqual(loginCredentials({ ...fields, companyCode: { value: "TEAM" } }, false), expected);
});
