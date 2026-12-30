import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { directoryApi } from "./directoryApi.js";
import { changePassword, getUser, login, logout, refreshSession, teamRequest } from "./team.js";

const platform = { id: "p", role: { code: "PLATFORM_ADMIN" }, company: null, mustChangePassword: false };
const admin = { id: "a", role: { code: "ADMIN" }, company: { id: "c" }, mustChangePassword: false };
const ok = data => Response.json({ success: true, data });
const session = user => ok({ user, accessToken: user.id + "-token", tokenType: "Bearer" });
const denied = (status, message, code) => Response.json({ success: false, message, code }, { status });

test("startup can retry offline, coalesces refresh and restores a platform account without company calls", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(options.credentials, "include");
    assert.equal(options.body, undefined);
    if (url.endsWith("/auth/refresh")) {
      assert.equal(options.method, "POST");
      return session(platform);
    }
    assert.equal(options.headers.Authorization, "Bearer p-token");
    if (url.endsWith("/auth/logout")) return ok(null);
    assert.ok(url.endsWith("/auth/me"));
    return ok({ ...platform, fullName: "Updated" });
  });
  fetch.mock.mockImplementationOnce(async () => { throw new TypeError("offline"); });
  const before = getUser();
  await assert.rejects(refreshSession(), /offline/);
  assert.equal(getUser(), before);
  await Promise.all([refreshSession(), refreshSession()]);
  assert.deepEqual(getUser(), platform);
  const account = directoryApi.endpoints.accountDetails;
  const query = store.dispatch(account.initiate(platform.id));
  await query.unwrap();
  assert.equal(getUser().fullName, "Updated");
  assert.equal(account.select(platform.id)(store.getState()).data.company, null);
  await logout();
  query.unsubscribe();
  assert.equal(getUser(), null);
  assert.equal(account.select(platform.id)(store.getState()).isUninitialized, true);
  assert.equal(fetch.mock.callCount(), 4);
});

test("expired and invalid cookies end the session without additional retries", async t => {
  for (const reason of ["Refresh token expired", "Invalid refresh token"]) {
    const fetch = t.mock.method(globalThis, "fetch", async url => {
      if (url.endsWith("/login")) return session(admin);
      return denied(401, url.endsWith("/refresh") ? reason : "Unauthorized");
    });
    await login({});
    await assert.rejects(teamRequest("/users"), { message: reason });
    assert.equal(getUser(), null);
    assert.equal(fetch.mock.callCount(), 3);
    fetch.mock.restore();
  }
});

test("one cookie rotation conflict can recover, a second resource 401 ends the session", async t => {
  let rotations = 0;
  const fetch = t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/refresh")) {
      if (++rotations === 1) return denied(409, "Try again", "REFRESH_TOKEN_ROTATED");
      return session(admin);
    }
    return denied(401, "Unauthorized");
  });
  await refreshSession();
  await assert.rejects(teamRequest("/users"), /Unauthorized/);
  assert.equal(getUser(), null);
  assert.equal(fetch.mock.callCount(), 5);
});

test("password-required code locks the workspace and changing password requires a new login", async t => {
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return session(admin);
    if (url.endsWith("/change-password") || url.endsWith("/logout")) return ok(null);
    return denied(403, "Change password", "PASSWORD_CHANGE_REQUIRED");
  });
  await login({});
  await assert.rejects(teamRequest("/users"), { code: "PASSWORD_CHANGE_REQUIRED" });
  assert.equal(getUser().mustChangePassword, true);
  await changePassword({ currentPassword: "temporary", newPassword: "Changed123" });
  assert.equal(getUser(), null);
  await assert.rejects(teamRequest("/users"), /sign in/);
  await login({});
  assert.deepEqual(getUser(), admin);
  await logout();
});

test("logout clears immediately and an outstanding refresh cannot restore the previous user", async t => {
  const pending = Promise.withResolvers();
  const started = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return session(admin);
    if (url.endsWith("/logout")) return ok(null);
    started.resolve();
    return pending.promise;
  });
  await login({});
  const refresh = refreshSession();
  await started.promise;
  const ending = logout();
  assert.equal(getUser(), null);
  pending.resolve(session(admin));
  await assert.rejects(refresh, /Session ended/);
  await ending;
  assert.equal(getUser(), null);
});

test("late responses cannot overwrite the next account and a changed company ends the session", async t => {
  const pending = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return session(admin);
    if (url.endsWith("/logout")) return ok(null);
    if (url.endsWith("/refresh")) return session({ ...admin, company: { id: "other" } });
    return pending.promise;
  });
  await login({});
  const old = teamRequest("/auth/me");
  await logout();
  await login({});
  pending.resolve(ok({ ...admin, fullName: "Stale" }));
  await assert.rejects(old, /Session ended/);
  assert.deepEqual(getUser(), admin);
  await assert.rejects(refreshSession(), /Account changed/);
  assert.equal(getUser(), null);
});
