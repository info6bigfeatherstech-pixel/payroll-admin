import test from "node:test";
import assert from "node:assert/strict";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { store } from "../app/store.js";
import { login, logout } from "./team.js";
import { companyApi } from "./companyApi.js";
import { settingsPatch } from "./settingsFields.js";
import { settingsApi, settingsScope } from "./settingsApi.js";

const user = { id: "u1", company: { id: "c1" }, role: { code: "HR" } };
const endpoint = settingsApi.endpoints.companySettings;
const ok = data => Response.json({ success: true, data });
const load = scope => store.dispatch(endpoint.initiate(scope, { forceRefetch: true, subscribe: false }));

async function session(t, respond, account = user) {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return ok({ user: account, accessToken: "token" });
    if (url.endsWith("/logout")) return ok(null);
    assert.equal(new URL(url).pathname, "/api/v1/settings");
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, "Bearer token");
    assert.equal(options.body, undefined);
    return respond();
  });
  await login({});
  t.after(() => logout());
}

test("skip settings until authenticated company identity is available", async t => {
  for (const account of [null, undefined, { ...user, id: null }, { ...user, company: null },
    { ...user, mustChangePassword: true }, { ...user, role: { code: "PLATFORM_ADMIN" }, company: null }]) {
    assert.equal(settingsScope(account), skipToken);
  }
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("Unexpected HTTP request"));
  await assert.rejects(load(settingsScope(user)).unwrap());
  assert.equal(fetch.mock.callCount(), 0);
});

test("authenticated GET returns the settings data object and isolates user and company caches", async t => {
  const settings = { id: "policy", timezone: "Asia/Dubai", attendanceFullDayPercent: 90 };
  await session(t, () => ok(settings));
  const scope = settingsScope(user);
  assert.deepEqual(await load(scope).unwrap(), settings);
  assert.deepEqual(endpoint.select(scope)(store.getState()).data, settings);
  for (const other of [{ ...scope, userId: "u2" }, { ...scope, companyId: "c2" }]) {
    assert.equal(endpoint.select(other)(store.getState()).data, undefined);
    await assert.rejects(load(other).unwrap(), { message: "Company settings are unavailable for this session." });
  }
});

test("settings preserves server errors and rejects empty or invalid policy responses", async t => {
  const responses = [Response.json({ success: false, message: "Denied", details: { reason: "role" } },
    { status: 403 }), ok(null), ok({ id: "policy", timezone: "Bad/Zone" })];
  await session(t, () => responses.shift());
  const scope = settingsScope(user);
  await assert.rejects(load(scope).unwrap(), { status: 403, message: "Denied" });
  await assert.rejects(load(scope).unwrap(), { message: "Company settings are unavailable." });
  await assert.rejects(load(scope).unwrap(), { message: "Company timezone is missing or invalid." });
});

test("late settings from a signed-out company cannot replace the next workspace", async t => {
  const second = { ...user, id: "u2", company: { id: "c2" } };
  let account = user;
  const pending = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return ok({ user: account, accessToken: "token" });
    if (url.endsWith("/logout")) return ok(null);
    return account === user ? pending.promise : ok({ id: "new", timezone: "Asia/Dubai" });
  });
  await login({});
  t.after(() => logout());
  const stale = load(settingsScope(user));
  await logout();
  account = second;
  await login({});
  const scope = settingsScope(second);
  assert.equal(endpoint.select(scope)(store.getState()).data, undefined);
  await load(scope).unwrap();
  pending.resolve(ok({ id: "old", timezone: "Asia/Kolkata" }));
  await stale;
  assert.equal(endpoint.select(scope)(store.getState()).data.timezone, "Asia/Dubai");
  assert.equal(endpoint.select(settingsScope(user))(store.getState()).data, undefined);
});

const policy = {
  id: "policy", timezone: "Asia/Dubai",
  attendanceFullDayPercent: 90, attendanceHalfDayPercent: 50, attendanceShortDayPercent: 25,
  leaveHalfDayCharge: 0.5, leaveShortCharge: 0.25,
};

test("settings allowlist validates backend ranges, steps, enums and combined policy limits", () => {
  const draft = { ...policy, id: "other", companyId: "other", userId: "other", name: "overwrite",
    attendanceShortDayEnabled: false, attendanceRepeatPunchMinutes: "0", leaveHourlyMaxHours: "2.75",
    attendanceShortDayCredit: "0.75", payrollDayBasis: "WORKING" };
  assert.deepEqual(settingsPatch(policy, draft), { changes: {
    attendanceShortDayEnabled: false, attendanceRepeatPunchMinutes: 0, leaveHourlyMaxHours: 2.75,
    attendanceShortDayCredit: 0.75, payrollDayBasis: "WORKING",
  }, errors: {} });
  for (const invalid of [
    { timezone: "Bad/Place" }, { attendanceFullDayPercent: 101 }, { attendanceHalfDayPercent: 90 },
    { attendanceShortDayPercent: 50 }, { attendanceShortDayCredit: 0.4 }, { attendanceRepeatPunchMinutes: 16 },
    { attendanceSinglePunchStatus: "FULL" }, { attendanceBreakRule: "SOMETIMES" }, { leaveHalfDayCharge: 0.1 },
    { leaveShortCharge: 0.75 }, { leaveHourlyMaxHours: 13 }, { leaveShortEnabled: "false" },
    { payrollDayBasis: "FIXED" }, { attendanceRepeatPunchMinutes: "" },
  ]) assert.ok(Object.keys(settingsPatch(policy, invalid).errors).length, JSON.stringify(invalid));
});

const update = (scope, draft) => store.dispatch(settingsApi.endpoints.updateCompanySettings.initiate({ scope, draft })).unwrap();

for (const code of ["ADMIN", "HR"]) test(code + " sends changed fields only, refreshes scoped policy and refreshes company on timezone change", async t => {
  const admin = { ...user, role: { code } };
  const scope = settingsScope(admin);
  let current = policy;
  const writes = [];
  let profiles = 0, policies = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return ok({ user: admin, accessToken: "token" });
    if (url.endsWith("/logout")) return ok(null);
    assert.equal(options.headers.Authorization, "Bearer token");
    if (url.endsWith("/companies/me")) {
      profiles++;
      return ok({ id: "c1", timezone: current.timezone });
    }
    assert.equal(new URL(url).pathname, "/api/v1/settings");
    if (options.method === "PATCH") {
      const body = JSON.parse(options.body);
      writes.push(body);
      if (body.leaveHourlyEnabled) return Response.json({ success: false, message: "Validation failed",
        details: { fieldErrors: { leaveHourlyEnabled: ["Rejected"] } } }, { status: 422 });
      current = { ...current, ...body };
    } else policies++;
    return ok(current);
  });
  await login({});
  t.after(() => logout());
  const profile = store.dispatch(companyApi.endpoints.currentCompany.initiate("c1"));
  const settings = store.dispatch(endpoint.initiate(scope));
  await Promise.all([profile.unwrap(), settings.unwrap()]);
  await assert.rejects(update({ ...scope, userId: "other" }, { timezone: "UTC" }));
  await assert.rejects(update({ ...scope, companyId: "other" }, { timezone: "UTC" }));
  await assert.rejects(update(scope, { leaveShortCharge: 1 }));
  await assert.rejects(update(scope, { timezone: policy.timezone }));
  assert.equal(writes.length, 0);
  await update(scope, { name: "ignore", id: "ignore", companyId: "ignore", userId: "ignore",
    timezone: " UTC ", attendanceFullDayPercent: 90 });
  await Promise.all(store.dispatch(settingsApi.util.getRunningQueriesThunk()));
  assert.deepEqual(writes, [{ timezone: "UTC" }]);
  assert.equal(endpoint.select(scope)(store.getState()).data.timezone, "UTC");
  assert.equal(companyApi.endpoints.currentCompany.select("c1")(store.getState()).data.timezone, "UTC");
  await update(scope, { attendanceRepeatPunchMinutes: "0" });
  await Promise.all(store.dispatch(settingsApi.util.getRunningQueriesThunk()));
  assert.equal(profiles, 2);
  assert.equal(policies, 3);
  await assert.rejects(update(scope, { leaveHourlyEnabled: true }), {
    status: 422, details: { fieldErrors: { leaveHourlyEnabled: ["Rejected"] } },
  });
  assert.equal(policies, 3);
  settings.unsubscribe();
  profile.unsubscribe();
});

for (const code of ["MANAGER", "TEAM_LEAD", "EMPLOYEE"]) test(code + " reads settings but cannot save", async t => {
  await session(t, () => ok(policy), { ...user, role: { code } });
  assert.deepEqual(await load(settingsScope(user)).unwrap(), policy);
  await assert.rejects(update(settingsScope(user), { timezone: "UTC" }),
    { message: "You do not have permission to edit company settings." });
});
