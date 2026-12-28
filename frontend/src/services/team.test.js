import test from "node:test";
import assert from "node:assert/strict";
import { login, getUser, logout, refreshSession, teamRequest, changePassword, listPage, listAll } from "./team.js";

test("concurrent expiry rotates once, password errors and logout", async t => {
  let rotations = 0;
  const user = { id: "a", role: { code: "ADMIN" } };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    const ok = (data, meta) => Response.json({ success: true, data, meta });
    const denied = message => Response.json({ success: false, message }, { status: 401 });
    if (url.endsWith("/login")) return ok({ accessToken: "old", user });
    assert.ok(!url.endsWith("/me"), "session already contains user");
    if (url.endsWith("/refresh")) {
      assert.equal(options.body, undefined);
      rotations++;
      return ok({ accessToken: "fresh", user });
    }
    if (url.endsWith("/logout")) return ok(null);
    if (options.headers.Authorization === "Bearer old") return denied("Access token expired");
    assert.equal(options.headers.Authorization, "Bearer fresh");
    if (url.endsWith("/change-password")) {
      return JSON.parse(options.body).currentPassword === "wrong"
        ? denied("Current password is incorrect") : ok(null);
    }
    assert.equal(new URL(url).searchParams.get("pageSize"), "20");
    return ok([new URL(url).searchParams.get("page")], { totalPages: 2 });
  });
  await login({ email: "sample@example.com", password: "sample" });
  assert.deepEqual(getUser(), user);
  await Promise.all([listPage("users"), listPage("roles")]);
  assert.deepEqual(await listAll("roles"), ["1", "2"]);
  await assert.rejects(changePassword({ currentPassword: "wrong" }), /incorrect/);
  assert.equal(rotations, 1);
  await changePassword({ currentPassword: "sample", newPassword: "sample2" });
  assert.equal(getUser(), null);
  await refreshSession();
  await logout();
  assert.equal(getUser(), null);
  await assert.rejects(teamRequest("/users"), /sign in/);
});
