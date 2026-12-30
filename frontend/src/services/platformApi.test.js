import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { getUser, login, logout } from "./team.js";
import { platformApi } from "./platformApi.js";

test("company details enforce permissions, validate IDs and cache each selection separately", async t => {
  const a = "11111111-1111-4111-8111-111111111111";
  const b = "22222222-2222-4222-8222-222222222222";
  const requests = [];
  let user;
  const ok = data => Response.json({ success: true, data });
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return ok({ user, accessToken: "test" });
    if (url.endsWith("/logout")) return ok(null);
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, "Bearer test");
    assert.equal(options.body, undefined);
    const { pathname, search } = new URL(url);
    assert.equal(search, "");
    requests.push(pathname);
    const id = pathname.split("/").at(-1);
    return ok({ id, name: "Test", code: "TEST", timezone: "UTC", isActive: id === a,
      createdAt: "2026-01-10", updatedAt: "2026-02-10" });
  });
  t.after(async () => { if (getUser()) await logout(); });
  const load = id => store.dispatch(platformApi.endpoints.platformCompany.initiate(id));
  for (const code of ["ADMIN", "HR", "MANAGER", "EMPLOYEE"]) {
    user = { id: code, company: { id: a }, role: { code } };
    await login({});
    await assert.rejects(load(a).unwrap(), { message: /access denied/ });
    await logout();
  }
  user = { id: "p", company: null, role: { code: "PLATFORM_ADMIN" } };
  await login({});
  for (const id of [undefined, null, "", "me", "../users"]) {
    await assert.rejects(load(id).unwrap(), { message: /Invalid company ID/ });
  }
  assert.deepEqual(requests, []);
  fetch.mock.mockImplementationOnce(async () => Response.json({ success: false, message: "Unavailable" }, { status: 503 }));
  const first = load(a);
  await assert.rejects(first.unwrap(), { status: 503 });
  assert.equal((await first.refetch().unwrap()).id, a);
  fetch.mock.mockImplementationOnce(async () => ok({ id: a, isActive: true }));
  await assert.rejects(load(b).unwrap(), { message: /verify company/ });
  assert.equal((await load(b).unwrap()).isActive, false);
  assert.equal((await load(a).unwrap()).id, a);
  assert.deepEqual(requests, [a, b].map(id => "/api/v1/companies/" + id));
  assert.deepEqual(getUser(), user);
});

test("a reloaded directory sends search and isolates late results from the unfiltered list", async t => {
  // Simulate a development tab that registered the pre-search query before a hot update.
  platformApi.injectEndpoints({
    overrideExisting: true,
    endpoints: builder => ({
      platformCompanies: builder.query({
        queryFn: () => { throw new Error("Obsolete directory query still registered"); },
      }),
    }),
  });
  const reloaded = await import("./platformApi.js?search-regression");
  const endpoint = reloaded.platformApi.endpoints.platformCompanies;
  const team = { id: "c1", name: "Team Centro", code: "TEAMCENTRO" };
  const late = Promise.withResolvers();
  const searches = [];
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "p", company: null, role: { code: "PLATFORM_ADMIN" } }, accessToken: "test",
    } });
    if (url.endsWith("/logout")) return Response.json({ success: true, data: null });
    const { pathname, searchParams } = new URL(url);
    assert.equal(pathname, "/api/v1/companies");
    assert.equal(searchParams.get("page"), "1");
    assert.equal(searchParams.get("pageSize"), "20");
    const search = searchParams.get("search");
    searches.push(search);
    if (search === "Team Centro") await late.promise;
    const data = search === "vbdggh" ? [] : [team];
    return Response.json({ success: true, data, meta: { total: data.length, totalPages: data.length } });
  });
  await login({});
  t.after(() => logout());
  const args = { page: 1, pageSize: 20, sortBy: "createdAt", sortOrder: "desc" };
  const load = search => store.dispatch(endpoint.initiate({ ...args, search }, { forceRefetch: true }));
  assert.deepEqual((await load("").unwrap()).companies, [team]);
  assert.deepEqual((await load("TEAMCENTRO").unwrap()).companies, [team]);
  const previous = load("Team Centro");
  const latest = load("vbdggh");
  const empty = { companies: [], total: 0, totalPages: 0 };
  assert.deepEqual(await latest.unwrap(), empty);
  late.resolve();
  assert.deepEqual((await previous.unwrap()).companies, [team]);
  assert.deepEqual(endpoint.select({ ...args, search: "vbdggh" })(store.getState()).data, empty);
  assert.deepEqual((await load("").unwrap()).companies, [team]);
  assert.deepEqual(searches, [null, "TEAMCENTRO", "Team Centro", "vbdggh", null]);
});

test("company listing sends authenticated server filters and normalizes pagination", async t => {
  const requests = [];
  const companies = [{ id: "c1", name: "Test & Co", code: "TEST_CO" }];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { pathname, searchParams } = new URL(url);
    if (pathname.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "platform", role: { code: "PLATFORM_ADMIN" }, company: null }, accessToken: "test",
    } });
    if (pathname.endsWith("/logout")) return Response.json({ success: true, data: null });
    assert.equal(pathname, "/api/v1/companies");
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, "Bearer test");
    assert.equal(options.body, undefined);
    requests.push(Object.fromEntries(searchParams));
    return Response.json({ success: true, data: companies, meta: { total: 41, totalPages: 3 } });
  });
  await login({});
  t.after(() => logout());
  async function query(args) {
    const result = await store.dispatch(platformApi.endpoints.platformCompanies.initiate(args, { subscribe: false })).unwrap();
    assert.deepEqual(result, { companies, total: 41, totalPages: 3 });
    return requests.pop();
  }
  const defaults = { page: "1", pageSize: "5", sortBy: "createdAt", sortOrder: "desc" };
  assert.deepEqual(await query({}), defaults);
  assert.deepEqual(await query({ search: "   ", isActive: "all", sortBy: "invalid", sortOrder: "invalid" }), defaults);
  for (const isActive of [true, false]) {
    assert.deepEqual(await query({ pageSize: 1, isActive }), { ...defaults, pageSize: "1", isActive: String(isActive) });
  }
  for (const sortBy of ["name", "code", "createdAt", "updatedAt"]) {
    for (const sortOrder of ["asc", "desc"]) {
      const search = sortBy === "code" ? "TEST_CO" : "Test & Co";
      assert.deepEqual(await query({ page: 2, pageSize: 20, search: " " + search + " ", sortBy, sortOrder }),
        { page: "2", pageSize: "20", search, sortBy, sortOrder });
    }
  }
});
