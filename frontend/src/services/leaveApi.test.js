import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { leaveApi as api } from "./leaveApi.js";
import { login } from "./team.js";

async function setup(t, respond) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: { user: { id: "u" }, accessToken: "test" } });
    assert.equal(options.headers.Authorization, "Bearer test");
    const path = url.split("/api/v1")[1];
    calls.push([options.method, path, options.body && JSON.parse(options.body)]);
    if (respond) return Response.json(respond(new URL(path, "https://test.invalid")));
    if (path.endsWith("/bad/reject")) return Response.json({ success: false, message: "Note required" }, { status: 400 });
    return Response.json({ success: true, data: path.includes("page=") ? [] : { id: "x" }, meta: { total: 12, totalPages: 1 } });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => { store.dispatch(api.util.resetApiState()); });
  async function run(name, args) {
    const result = await store.dispatch(api.endpoints[name].initiate(args)).unwrap();
    await Promise.all(store.dispatch(api.util.getRunningQueriesThunk()));
    return result;
  }
  return { calls, run };
}

test("leave types preserve false filters, pagination and write payloads", async t => {
  const { run, calls } = await setup(t);
  const type = { name: "Casual Leave", code: "CL" };
  await run("createLeaveType", type);
  await run("updateLeaveType", { id: "x", ...type });
  await run("deactivateLeaveType", "x");
  assert.deepEqual(await run("leaveType", "x"), { id: "x" });
  assert.equal((await run("leaveTypes", { page: 2, filters: { isActive: false } })).meta.total, 12);
  assert.deepEqual(calls.slice(0, 3), [
    ["POST", "/leaves/types", type], ["PATCH", "/leaves/types/x", type], ["DELETE", "/leaves/types/x", undefined],
  ]);
  assert.equal(calls[3][1], "/leaves/types/x");
  assert.equal(calls[4][1], "/leaves/types?page=2&pageSize=10&isActive=false");
});

test("personal routes omit management fields and requests refresh balances", async t => {
  const { run, calls } = await setup(t);
  const allocation = { employeeId: "e", leaveTypeId: "l", year: 2026, allocated: 0.5 };
  await run("setLeaveBalance", allocation);
  assert.deepEqual(calls[0], ["PUT", "/leaves/balances", allocation]);
  const body = { leaveTypeId: "l", from: "2026-04-01", to: "2026-04-01", dayPart: "FIRST_HALF", reason: "Travel" };
  for (const own of [false, true]) {
    const root = own ? "/leaves/me" : "/leaves";
    await run("leaveBalances", { own, employeeId: "e", year: 2026 });
    assert.equal(calls.at(-1)[1], root + "/balances?" + (own ? "" : "employeeId=e&") + "year=2026");
    await run("leaveRequests", { own, filters: { status: "PENDING", employeeId: "e", departmentId: "d", to: "" } });
    assert.equal(calls.at(-1)[1], root + "?page=1&pageSize=10&status=PENDING" + (own ? "" : "&employeeId=e&departmentId=d"));
    await run("leaveRequest", { own, id: "x" });
    assert.equal(calls.at(-1)[1], root + "/x");
    calls.length = 0;
    await run("createLeaveRequest", { own, ...body, employeeId: "e" });
    assert.deepEqual(calls[0], ["POST", root, own ? body : { ...body, employeeId: "e" }]);
    assert.equal(calls.length, own ? 7 : 4);
    calls.length = 0;
    await run("cancelLeave", { own, id: "x" });
    assert.deepEqual(calls[0], ["POST", root + "/x/cancel", {}]);
  }
});

test("decisions trim notes and failed mutations preserve cached requests", async t => {
  const { run, calls } = await setup(t);
  await run("approveLeave", { id: "x", note: " " });
  await run("rejectLeave", { id: "x", note: "  Invalid dates  " });
  assert.deepEqual(calls, [
    ["POST", "/leaves/x/approve", {}],
    ["POST", "/leaves/x/reject", { note: "Invalid dates" }],
  ]);
  await run("leaveRequests");
  await assert.rejects(run("rejectLeave", { id: "bad" }), { status: 400, message: "Note required" });
  assert.equal(calls.length, 4);
});

test("reactivating a type refreshes options and saving a yearly total reloads balances", async t => {
  const { run, calls } = await setup(t);
  await run("leaveTypeOptions");
  const scope = { employeeId: "e", year: 2026 };
  await run("leaveBalances", scope);
  calls.length = 0;
  await run("updateLeaveType", { id: "cl", isActive: true });
  assert.deepEqual(calls[0], ["PATCH", "/leaves/types/cl", { isActive: true }]);
  assert.ok(calls.some(([, path]) => path.startsWith("/leaves/types?")));
  calls.length = 0;
  const body = { ...scope, leaveTypeId: "cl", allocated: 12.5 };
  await run("setLeaveBalance", body);
  assert.deepEqual(calls, [
    ["PUT", "/leaves/balances", body],
    ["GET", "/leaves/balances?employeeId=e&year=2026", undefined],
  ]);
});

test("personal cancellation refreshes the signed-in employee's pending history, details and balance", async t => {
  const { run, calls } = await setup(t);
  const scope = { own: true, userId: "u" };
  await run("leaveRequests", { ...scope, page: 2, filters: { status: "PENDING" } });
  await run("leaveRequest", { ...scope, id: "x" });
  await run("leaveBalances", { ...scope, year: 2026 });
  calls.length = 0;
  await run("cancelLeave", { own: true, id: "x" });
  assert.deepEqual(calls.shift(), ["POST", "/leaves/me/x/cancel", {}]);
  assert.deepEqual(calls.map(([, url]) => url).sort(), [
    "/leaves/me/balances?year=2026", "/leaves/me/x", "/leaves/me?page=2&pageSize=10&status=PENDING",
  ]);
});

test("team lists scope every page to one report and discard unrelated rows", async t => {
  const { run, calls } = await setup(t, url => {
    const employeeId = url.searchParams.get("employeeId");
    const page = url.searchParams.get("page");
    return {
      success: true, meta: { totalPages: employeeId === "a" ? 2 : 1 },
      data: [{ employeeId, createdAt: "2026-01-0" + page }, { employeeId: "unrelated" }],
    };
  });
  const args = { managerId: "m", status: "PENDING", employeeIds: [] };
  assert.deepEqual(await run("teamLeaveRequests", args), []);
  assert.equal(calls.length, 0);
  const rows = await run("teamLeaveRequests", { ...args, employeeIds: ["a", "b"] });
  assert.equal(calls.length, 3);
  for (const [, path] of calls) assert.match(path, /^\/leaves\?page=[12]&pageSize=100&employeeId=[ab]&status=PENDING$/);
  assert.deepEqual(rows.map(row => row.employeeId), ["a", "a", "b"]);
  assert.equal(rows[0].createdAt, "2026-01-02");
});

test("approval and cancellation refresh attendance, rejection leaves attendance unchanged", async t => {
  await import("./attendanceApi.js");
  const { run, calls } = await setup(t, url => ({
    success: true,
    data: url.pathname.startsWith("/attendance") && url.pathname !== "/attendance/me/summary" ? [] : {},
    meta: { totalPages: 1 },
  }));
  await run("dailyRecords", { collection: "attendance", date: "2026-12-28" });
  await run("monthlySummary", "2026-12");
  await run("selfHistory", { month: "2026-12", userId: "u" });
  for (const mutation of ["approveLeave", "cancelLeave", "rejectLeave"]) {
    calls.length = 0;
    await run(mutation, { id: "x", note: "Reviewed" });
    const reads = calls.filter(([method]) => method === "GET").map(([, path]) => path.split("?")[0]).sort();
    assert.deepEqual(reads, mutation === "rejectLeave" ? [] :
      ["/attendance", "/attendance/me", "/attendance/me/summary", "/attendance/summary"]);
  }
});

test("leave report loads every page with the same date range", async t => {
  const { run, calls } = await setup(t, url => ({
    success: true, data: [{ id: url.searchParams.get("page") }], meta: { totalPages: 2 },
  }));
  const rows = await run("leaveReport", { from: "2026-12-01", to: "2026-12-31" });
  assert.deepEqual(rows, [{ id: "1" }, { id: "2" }]);
  assert.deepEqual(calls.map(([, path]) => path), [1, 2].map(n =>
    "/leaves?page=" + n + "&pageSize=100&from=2026-12-01&to=2026-12-31"));
});
