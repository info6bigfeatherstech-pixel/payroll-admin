import test from "node:test";
import assert from "node:assert/strict";
import { loginCredentials } from "../pages/loginCredentials.js";
import { login, getUser, logout, refreshSession, teamRequest, changePassword, listPage, listAll } from "./team.js";

test("both login forms establish a bearer session and preserve the password change flag", async t => {
  const credentials = { email: "user@example.org", password: "temporary" };
  const fields = { email: { value: credentials.email }, password: { value: credentials.password },
    companyCode: { value: " company_01 " } };
  let company;
  let user;
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    assert.equal(options.method, "POST");
    if (url.endsWith("/api/v1/auth/login")) {
      assert.deepEqual(JSON.parse(options.body), company ? { ...credentials, companyCode: company.code } : credentials);
      return Response.json({ success: true, message: "Login successful",
        data: { user, accessToken: user.id + "-token", tokenType: "Bearer", expiresIn: "15m" } });
    }
    assert.ok(url.endsWith("/auth/change-password"));
    assert.equal(options.headers.Authorization, "Bearer " + user.id + "-token");
    return Response.json({ success: true, data: null });
  });
  for (company of [{ id: "c", code: "COMPANY_01", name: "Company", timezone: "UTC" }, null]) {
    user = { id: company ? "company-user" : "platform-user", company, mustChangePassword: true,
      role: { code: company ? "ADMIN" : "PLATFORM_ADMIN" } };
    await login(loginCredentials(fields, Boolean(company)));
    assert.deepEqual(getUser(), user);
    await changePassword({ currentPassword: credentials.password, newPassword: "Changed123" });
    assert.equal(getUser(), null);
  }
  assert.equal(fetch.mock.callCount(), 4);
});

test("login reports credential, company and validation failures without starting a session", async t => {
  const failures = [
    [401, { message: "Invalid email or password" }],
    [403, { message: "Company is inactive" }],
    [422, { message: "Validation failed", details: {
      formErrors: [], fieldErrors: { email: ["Valid email is required"] },
    } }, "Valid email is required"],
  ];
  const fetch = t.mock.method(globalThis, "fetch");
  for (const [status, body, message = body.message] of failures) {
    fetch.mock.mockImplementationOnce(() => Response.json({ success: false, ...body }, { status }));
    await assert.rejects(login({ companyCode: "COMPANY_01", email: "user@example.org", password: "wrong" }),
      { status, message });
    assert.equal(getUser(), null);
  }
  assert.equal(fetch.mock.callCount(), failures.length);
});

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
