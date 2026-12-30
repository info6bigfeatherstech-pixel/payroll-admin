import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { changePassword, getUser, login, logout } from "./team.js";
import { companyQueryId } from "../context/workspaceIdentity.js";
import { platformApi } from "./platformApi.js";

test("PATCH allows only editable fields and refreshes lists and the selected company", async t => {
  const id = "11111111-1111-4111-8111-111111111111";
  const other = "22222222-2222-4222-8222-222222222222";
  const user = { id: "platform", company: null, role: { code: "PLATFORM_ADMIN" } };
  const ok = data => Response.json({ success: true, data });
  const reads = [];
  const writes = [];
  const company = { id, name: "Original", code: "CO", timezone: "UTC", isActive: true };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return ok({ user, accessToken: "test" });
    if (url.endsWith("/logout")) return ok(null);
    if (options.method === "PATCH") {
      assert.equal(new URL(url).pathname, "/api/v1/companies/" + id);
      const body = JSON.parse(options.body);
      writes.push(body);
      if (writes.length === 1) return Response.json({ success: false, details: {
        fieldErrors: { timezone: ["Invalid timezone"] },
      } }, { status: 422 });
      Object.assign(company, body);
      return ok(company);
    }
    reads.push(url);
    if (url.includes("?")) return Response.json({ success: true, data: [], meta: { total: 0, totalPages: 0 } });
    return ok({ ...company, id: url.split("/").at(-1) });
  });
  t.after(async () => { await logout(); });
  const endpoints = platformApi.endpoints;
  const update = changes => store.dispatch(endpoints.updatePlatformCompany.initiate({ id, ...changes })).unwrap();
  await assert.rejects(update({ name: "Denied" }), { status: 403 });
  await login({});
  await assert.rejects(update({ id: "me", name: "Denied" }), { status: 400 });
  await assert.rejects(update({ code: "NEW", isActive: false }), { status: 400 });
  for (const arg of [{ search: "Original", page: 2 }, { pageSize: 5 }, { pageSize: 1, isActive: true }]) {
    await store.dispatch(endpoints.platformCompanies.initiate(arg)).unwrap();
  }
  for (const key of [id, other]) await store.dispatch(endpoints.platformCompany.initiate(key)).unwrap();
  const changes = { timezone: "Asia/Kolkata", code: "NEW", isActive: false };
  await assert.rejects(update(changes), { status: 422, details: { fieldErrors: { timezone: ["Invalid timezone"] } } });
  assert.equal(reads.length, 5);
  assert.equal((await update(changes)).timezone, changes.timezone);
  await Promise.all(store.dispatch(platformApi.util.getRunningQueriesThunk()));
  assert.deepEqual(writes, [{ timezone: changes.timezone }, { timezone: changes.timezone }]);
  assert.deepEqual(reads.slice(5).sort(), reads.slice(0, 4).sort());
  assert.equal(endpoints.platformCompany.select(id)(store.getState()).data.timezone, changes.timezone);
  await t.test("both status changes send only isActive and refresh lists and selected details", async () => {
    for (const statusChange of [false, true]) {
      const start = reads.length;
      const result = await update({ statusChange, name: "Ignored", timezone: "UTC", code: "IGNORED" });
      assert.deepEqual(writes.at(-1), { isActive: statusChange });
      assert.equal(result.isActive, statusChange);
      await Promise.all(store.dispatch(platformApi.util.getRunningQueriesThunk()));
      assert.deepEqual(reads.slice(start).sort(), reads.slice(0, 4).sort());
      assert.equal(endpoints.platformCompany.select(id)(store.getState()).data.isActive, statusChange);
    }
  });
  assert.deepEqual(getUser(), user);
});

test("create posts once and refreshes platform lists and counts without refetching details", async t => {
  const company = { id: "11111111-1111-4111-8111-111111111111", name: "New Co", isActive: true };
  const user = { id: "p", company: null, role: { code: "PLATFORM_ADMIN" } };
  const payload = { name: company.name, code: "NEW", admin: {
    firstName: "First", lastName: "Last", email: "admin@example.com", password: "Example1",
  } };
  const posts = [];
  const lists = [];
  let details = 0;
  const ok = data => Response.json({ success: true, data });
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return ok({ user, accessToken: "test" });
    if (url.endsWith("/logout")) return ok(null);
    if (options.method === "POST") {
      assert.equal(new URL(url).pathname, "/api/v1/companies");
      assert.equal(options.headers.Authorization, "Bearer test");
      posts.push(JSON.parse(options.body));
      return Response.json({ success: true, data: { company, admin: { mustChangePassword: true } } }, { status: 201 });
    }
    if (url.endsWith(company.id)) {
      details++;
      return ok(company);
    }
    lists.push(url);
    return Response.json({ success: true, data: [], meta: { total: posts.length, totalPages: posts.length } });
  });
  t.after(async () => { await logout(); });
  const endpoints = platformApi.endpoints;
  const create = () => store.dispatch(endpoints.createPlatformCompany.initiate(() => payload)).unwrap();
  await assert.rejects(create(), { status: 403 });
  await login({});
  const args = [{ page: 2, search: "New", pageSize: 20, isActive: true, sortBy: "name", sortOrder: "asc" }, { pageSize: 5 },
    { pageSize: 1, isActive: true }, { pageSize: 1, isActive: false }];
  for (const arg of args) await store.dispatch(endpoints.platformCompanies.initiate(arg)).unwrap();
  await store.dispatch(endpoints.platformCompany.initiate(company.id)).unwrap();
  const errors = { fieldErrors: { "admin.email": ["Invalid email"] } };
  fetch.mock.mockImplementationOnce(async () => Response.json({ success: false, details: errors }, { status: 422 }));
  await assert.rejects(create(), { status: 422, details: errors });
  fetch.mock.mockImplementationOnce(async () => Response.json({ success: false,
    message: "Invalid input " + payload.admin.password,
    details: { fieldErrors: { "admin.password": [payload.admin.password] } },
  }, { status: 422 }));
  await assert.rejects(create(), error => error.status === 422 && !JSON.stringify(error).includes(payload.admin.password));
  fetch.mock.mockImplementationOnce(async () => { throw new TypeError("offline"); });
  await assert.rejects(create(), { status: "FETCH_ERROR" });
  assert.equal(lists.length, 4);
  assert.deepEqual(await create(), company);
  await Promise.all(store.dispatch(platformApi.util.getRunningQueriesThunk()));
  assert.deepEqual(posts, [payload]);
  assert.equal(lists.length, 8);
  assert.deepEqual(lists.slice(4).sort(), lists.slice(0, 4).sort());
  assert.equal(details, 1);
  assert.deepEqual(getUser(), user);
  assert.equal(JSON.stringify(store.getState()).includes(payload.admin.password), false);
});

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

test("initial admin login after creation requires password change and a fresh company session", async t => {
  const platform = { id: "platform", role: { code: "PLATFORM_ADMIN" }, company: null };
  const company = { id: "11111111-1111-4111-8111-111111111111", code: "CO", name: "Test Co" };
  const admin = { id: "admin", email: "initial@example.org", firstName: "First", lastName: "Last",
    role: { code: "ADMIN" }, mustChangePassword: true };
  const ok = data => Response.json({ success: true, data });
  let changed = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/logout")) return ok(null);
    const body = JSON.parse(options.body);
    if (url.endsWith("/login")) {
      const user = body.companyCode ? { ...admin, company, mustChangePassword: !changed } : platform;
      return ok({ user, accessToken: "test" });
    }
    if (url.endsWith("/change-password")) {
      changed = true;
      return ok(null);
    }
    assert.ok(url.endsWith("/companies"));
    assert.equal(options.method, "POST");
    return Response.json({ success: true, data: { company, admin } }, { status: 201 });
  });
  t.after(async () => { if (getUser()) await logout(); });
  await login({ email: "platform@example.org", password: "TestPass1" });
  const initial = { email: admin.email, firstName: admin.firstName, lastName: admin.lastName, password: "Initial123" };
  const created = await store.dispatch(platformApi.endpoints.createPlatformCompany.initiate(() => ({
    name: company.name, code: company.code, admin: initial,
  }))).unwrap();
  assert.deepEqual(getUser(), platform);
  await logout();
  const credentials = { companyCode: created.code, email: initial.email, password: initial.password };
  await login(credentials);
  assert.equal(companyQueryId(getUser()), null);
  assert.equal(getUser().mustChangePassword, true);
  await changePassword({ currentPassword: initial.password, newPassword: "Changed123" });
  assert.equal(getUser(), null);
  await login({ ...credentials, password: "Changed123" });
  assert.equal(companyQueryId(getUser()), created.id);
  assert.deepEqual(store.getState()[platformApi.reducerPath].mutations, {});
});

test("platform operations reject missing, company and password-blocked sessions before fetch", async t => {
  const id = "11111111-1111-4111-8111-111111111111";
  let user;
  const unexpected = [];
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: { user, accessToken: "test" } });
    if (!url.endsWith("/logout")) unexpected.push(url);
    return Response.json({ success: true, data: null });
  });
  t.after(async () => { if (getUser()) await logout(); });
  const { platformCompanies, platformCompany, createPlatformCompany, updatePlatformCompany } = platformApi.endpoints;
  for (const code of [null, "ADMIN", "HR", "MANAGER", "EMPLOYEE", "PLATFORM_ADMIN"]) {
    if (code) {
      const blocked = code === "PLATFORM_ADMIN";
      user = { id: code, role: { code }, company: blocked ? null : { id }, mustChangePassword: blocked };
      await login({});
    }
    for (const request of [platformCompanies.initiate({}), platformCompany.initiate(id),
      createPlatformCompany.initiate(() => ({})), updatePlatformCompany.initiate({ id, name: "Test" }),
      updatePlatformCompany.initiate({ id, statusChange: false })]) {
      await assert.rejects(store.dispatch(request).unwrap(), { status: 403 });
    }
    if (code) await logout();
  }
  assert.deepEqual(unexpected, []);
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
