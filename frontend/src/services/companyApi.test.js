import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { companyContext, companyQueryId, workspaceIdentity } from "../context/workspaceIdentity.js";
import { companyApi } from "./companyApi.js";
import { getUser, login, logout } from "./team.js";

const summary = { id: "c1", name: "Company", code: "CO", timezone: "UTC" };
const details = { ...summary, isActive: true, createdAt: "2026-01-01", updatedAt: "2026-01-02" };
const user = { id: "u1", role: { code: "ADMIN" }, company: summary };
const endpoint = companyApi.endpoints.currentCompany;
const load = (id = summary.id) => store.dispatch(endpoint.initiate(id));
const ok = data => Response.json({ success: true, data });
const fail = (status, code) => Response.json({ success: false, message: "Denied", code }, { status });

async function signIn(t, respond) {
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/login")) return ok({ user, accessToken: "first" });
    if (path.endsWith("/logout")) return ok(null);
    if (path.endsWith("/refresh")) return ok({ user, accessToken: "second" });
    assert.equal(path, "/api/v1/companies/me");
    assert.equal(new URL(url).search, "");
    assert.equal(options.method, "GET");
    assert.equal(options.body, undefined);
    assert.deepEqual(Object.keys(options.headers), ["Authorization"]);
    return respond(options.headers.Authorization);
  });
  await login({});
  t.after(() => logout());
}

test("only authenticated company roles query details; employee eligibility stays independent", () => {
  for (const code of ["ADMIN", "HR", "MANAGER", "EMPLOYEE"]) {
    const account = { ...user, role: { code } };
    assert.equal(companyQueryId(account), summary.id);
    assert.equal(workspaceIdentity(account).loadLinkedEmployee, ["MANAGER", "EMPLOYEE"].includes(code));
    assert.equal(companyQueryId({ ...account, mustChangePassword: true }), null);
  }
  for (const account of [undefined, null, { ...user, company: null }, { ...user, role: null },
    { ...user, role: { code: "PLATFORM_ADMIN" }, company: null }, { ...user, role: { code: "PLATFORM_ADMIN" } }]) {
    assert.equal(companyQueryId(account), null);
  }
  assert.deepEqual(companyContext(null, null, { currentData: details, isFetching: true }), {
    companyId: null, company: null, companyLoading: false, companyError: null, retryCompany: undefined,
  });
});

test("company ID scopes the cache, stays out of HTTP and survives a 401 refresh", async t => {
  const tokens = [];
  await signIn(t, token => {
    tokens.push(token);
    return token === "Bearer first" ? fail(401) : ok(details);
  });
  const request = load();
  assert.deepEqual(await request.unwrap(), details);
  assert.deepEqual(endpoint.select(summary.id)(store.getState()).data, details);
  assert.equal(endpoint.select("c2")(store.getState()).isUninitialized, true);
  await assert.rejects(load("c2").unwrap(), { message: /unavailable/ });
  assert.deepEqual(tokens, ["Bearer first", "Bearer second"]);
});

test("empty and mismatched responses are rejected before caching", async t => {
  const responses = [null, { ...details, id: "other" }];
  await signIn(t, () => ok(responses.shift()));
  const request = load();
  await assert.rejects(request.unwrap(), { message: /unavailable/ });
  await assert.rejects(request.refetch().unwrap(), { message: /identity/ });
  assert.equal(endpoint.select(summary.id)(store.getState()).data, undefined);
});

test("loading uses summary, retry recovers and access errors suppress stale data", async t => {
  const responses = [() => { throw new TypeError("offline"); }, () => ok(details), () => fail(403), () => fail(404)];
  await signIn(t, () => responses.shift()());
  const request = load();
  const context = () => {
    const { data, error, isLoading } = endpoint.select(summary.id)(store.getState());
    return companyContext(summary.id, summary, { currentData: data, error, isFetching: isLoading, refetch: request.refetch });
  };
  assert.equal(context().companyLoading, true);
  assert.deepEqual(context().company, summary);
  await request;
  assert.equal(context().companyError.status, "FETCH_ERROR");
  await context().retryCompany().unwrap();
  assert.deepEqual(context().company, details);
  for (const status of [403, 404]) {
    await context().retryCompany();
    assert.equal(context().companyError.status, status);
    assert.equal(context().company, null);
  }
});

test("password challenge disables company access until reauthentication", async t => {
  await signIn(t, () => fail(403, "PASSWORD_CHANGE_REQUIRED"));
  await assert.rejects(load().unwrap(), { status: 403 });
  assert.equal(getUser().mustChangePassword, true);
  assert.equal(companyQueryId(getUser()), null);
});
