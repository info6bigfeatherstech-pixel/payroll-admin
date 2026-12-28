import { test } from "node:test";
import assert from "node:assert/strict";
import { login, logout } from "./team.js";
import { matchingLogins, linkEmployeeLogin } from "./employeeLogin.js";

test("matches the full employee email across search pages and sends only the chosen user ID", async t => {
  const email = "a".repeat(60) + "+staff@department.example.org";
  const match = { id: "available", email, isActive: true, employee: null };
  const ok = (data, meta) => Response.json({ success: true, data, meta });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.endsWith("/login")) return ok({ user: { id: "admin" }, accessToken: "mock" });
    if (pathname.endsWith("/logout")) return ok(null);
    if (pathname.endsWith("/users")) {
      assert.equal(searchParams.get("linked"), "false");
      assert.equal(searchParams.get("isActive"), "true");
      assert.equal(searchParams.get("search"), email.slice(0, 80));
      return ok(searchParams.get("page") === "1" ? [
        { ...match, email: email + ".in" },
        { ...match, employee: { id: "another" } },
        { ...match, isActive: false },
      ] : [match], { totalPages: 2 });
    }
    assert.equal(pathname, "/api/v1/employees/staff/login/link");
    assert.equal(options.method, "POST");
    assert.deepEqual(JSON.parse(options.body), { userId: "available" });
    return ok({ id: "staff" });
  });
  await login({});
  try {
    assert.deepEqual(await matchingLogins(email.toUpperCase()), [match]);
    assert.equal((await linkEmployeeLogin("staff", match.id)).data.id, "staff");
  } finally {
    await logout();
  }
});
