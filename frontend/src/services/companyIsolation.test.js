import test from "node:test";
import { setImmediate } from "node:timers/promises";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { companyQueryId, workspaceIdentity } from "../context/workspaceIdentity.js";
import { api } from "./api.js";
import "./attendanceApi.js";
import "./companyApi.js";
import "./platformApi.js";
import { getUser, login, logout, refreshSession } from "./team.js";

const companyUser = (id, companyId) => ({
  id, role: { code: "MANAGER" }, company: { id: companyId, name: companyId },
});
const first = companyUser("u1", "company-a");
const second = companyUser("u2", "company-b");
const platform = { id: "admin", role: { code: "PLATFORM_ADMIN" }, company: null };
const args = { collection: "roles", page: 1 };
const run = (name, arg, options) => store.dispatch(api.endpoints[name].initiate(arg, options));
const cache = () => store.getState()[api.reducerPath].queries;
const ok = data => Response.json({ success: true, data });

function browser(t, initialUser) {
  let user = initialUser;
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    const { pathname, search } = new URL(url);
    if (pathname.endsWith("/logout")) return ok(null);
    if (pathname.endsWith("/refresh") || pathname.endsWith("/login")) {
      assert.equal(options.credentials, "include");
      if (pathname.endsWith("/refresh")) assert.equal(options.body, undefined);
      return ok({ user, accessToken: user.id + "-token" });
    }
    assert.equal(options.headers.Authorization, "Bearer " + user.id + "-token");
    assert.ok(!search.includes("company"));
    if (pathname.endsWith("/companies/me")) return ok(user.company);
    if (pathname.endsWith("/attendance/me/summary")) {
      return ok({ employee: { id: user.id, employeeCode: "E1", isActive: true } });
    }
    if (pathname.endsWith("/companies")) {
      return Response.json({ success: true, data: [], meta: { total: 0, totalPages: 0 } });
    }
    assert.ok(pathname.endsWith("/roles"));
    return ok([{ id: user.company.id }]);
  });
  t.after(async () => { if (getUser()) await logout(); });
  return { fetch, setUser: next => { user = next; } };
}

test("logout removes company details, linked employee and directory before the next login", async t => {
  const client = browser(t, first);
  await login({});
  const a = run("directoryPage", args);
  await Promise.all([a.unwrap(), run("currentCompany", first.company.id).unwrap(),
    run("linkedEmployee", first.id).unwrap()]);
  assert.equal(Object.keys(cache()).length, 3);
  const ending = logout();
  assert.deepEqual(cache(), {});
  await ending;
  client.setUser(second);
  await login({});
  assert.equal(api.endpoints.linkedEmployee.select(first.id)(store.getState()).data, undefined);
  const b = run("directoryPage", args);
  assert.notEqual(a.queryCacheKey, b.queryCacheKey);
  assert.deepEqual(await b.unwrap(), { success: true, data: [{ id: second.company.id }] });
  assert.deepEqual(await run("currentCompany", second.company.id).unwrap(), second.company);
  assert.equal((await run("linkedEmployee", second.id).unwrap()).id, second.id);
  assert.ok(!JSON.stringify(cache()).includes(first.company.id));
});

test("a delayed directory response cannot repopulate another company's page", async t => {
  const client = browser(t, first);
  await login({});
  const pending = Promise.withResolvers();
  client.fetch.mock.mockImplementationOnce(() => pending.promise);
  const late = run("directoryPage", args);
  await logout();
  client.setUser(second);
  await login({});
  const current = run("directoryPage", args);
  const result = await current.unwrap();
  pending.resolve(ok([{ id: first.company.id }]));
  await late;
  await setImmediate();
  assert.equal(result.data[0].id, second.company.id);
  assert.deepEqual(cache()[current.queryCacheKey].data, result);
  assert.ok(!JSON.stringify(cache()).includes(first.company.id));
});

test("cookie restoration retains the company scope until an identity mismatch clears it", async t => {
  const client = browser(t, first);
  await refreshSession();
  assert.equal(companyQueryId(getUser()), first.company.id);
  const page = run("directoryPage", args);
  await page.unwrap();
  await refreshSession();
  assert.equal(run("directoryPage", args).queryCacheKey, page.queryCacheKey);
  client.setUser(companyUser(first.id, second.company.id));
  await assert.rejects(refreshSession(), /Account changed/);
  assert.equal(getUser(), null);
  assert.deepEqual(cache(), {});
  await login({});
  const fresh = run("directoryPage", args);
  assert.notEqual(fresh.queryCacheKey, page.queryCacheKey);
  assert.equal((await fresh.unwrap()).data[0].id, second.company.id);
});

test("platform and company sessions do not retain one another's caches", async t => {
  const client = browser(t, first);
  await login({});
  await run("linkedEmployee", first.id).unwrap();
  await logout();
  client.setUser(platform);
  await login({});
  assert.equal(companyQueryId(getUser()), null);
  assert.equal(workspaceIdentity(getUser()).loadLinkedEmployee, false);
  assert.deepEqual(cache(), {});
  await run("platformCompanies", { page: 1 }).unwrap();
  await logout();
  client.setUser(second);
  await login({});
  assert.deepEqual(cache(), {});
});
