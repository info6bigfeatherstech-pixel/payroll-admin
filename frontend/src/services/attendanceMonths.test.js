import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api.js";
import "./attendanceApi.js";
import "./correctionApi.js";
import "./leaveApi.js";
import { login } from "./team.js";
import { affectedMonths, canReadMonths, monthAccess, monthConflict } from "./attendanceMonths.js";
import { ROLES } from "../auth/permissions.js";

const month = "2026-12";
const query = status => ({ currentData: [{ month, status }] });

test("only company admins and HR may query attendance months", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(canReadMonths(role), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});

test("only explicit OPEN and READY allow changes, never stale or unavailable results", () => {
  for (const status of ["OPEN", "READY"]) assert.equal(monthAccess([month], [query(status)]).blocked, false);
  for (const result of [query("CLOSED"), query("INVALID"), {}, { currentData: [] },
    { ...query("OPEN"), error: { status: 403 } }, { ...query("OPEN"), isFetching: true },
    { ...query("READY"), isUninitialized: true }]) {
    assert.equal(monthAccess([month], [result]).blocked, true);
  }
  assert.equal(monthAccess([], [query("OPEN")]).blocked, true);
  assert.equal(monthAccess(["2026-11"], [query("READY")]).blocked, true);
});

test("recalculation checks every month including February and cross-year ranges", () => {
  const months = affectedMonths("2026-01-31", "2026-03-02");
  assert.deepEqual(months, ["2026-01", "2026-02", "2026-03"]);
  const currentData = months.map((month, i) => ({ month, status: i === 1 ? "CLOSED" : "READY" }));
  assert.match(monthAccess(months, [{ currentData }]).message, /2026-02 is closed/);
  const years = affectedMonths("2026-12-31", "2027-01-01");
  assert.deepEqual(years, [month, "2027-01"]);
  assert.equal(monthAccess(years, [query("OPEN")]).blocked, true);
  assert.equal(monthAccess(years, [query("OPEN"), { currentData: [{ month: "2027-01", status: "READY" }] }]).blocked, false);
});

test("closed conflicts are distinct from other 409 and server errors", () => {
  assert.deepEqual(monthConflict(409, { message: "Month 2026-11, 2026-12 is closed" }), ["2026-11", month]);
  assert.equal(monthConflict(409, { message: "Duplicate punch" }), undefined);
  assert.equal(monthConflict(500, { details: { months: [month] } }), undefined);
});

test("one authenticated year query is shared and stale writes return the server's closed months", async t => {
  const paths = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: { user: { id: "u" }, accessToken: "test" } });
    assert.equal(options.headers.Authorization, "Bearer test");
    paths.push(url.split("/api/v1")[1]);
    if (options.method === "GET") return Response.json({ success: true, data: [{ month, status: "OPEN", closedBy: null }] });
    return Response.json({ success: false, code: "CONFLICT", message: "Month 2026-12 is closed",
      details: { months: [month] } }, { status: 409 });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => store.dispatch(api.util.resetApiState()));
  const run = (name, body) => store.dispatch(api.endpoints[name].initiate(body)).unwrap();
  await Promise.all([run("attendanceMonths", "2026"), run("attendanceMonths", "2026")]);
  assert.deepEqual(paths, ["/months?year=2026"]);
  const values = { employeeId: "e", punchId: "p", date: "2026-01-01", time: "08:00", timezone: "Asia/Kolkata", reason: "Missed punch" };
  for (const [name, body] of [
    ["manualPunch", { employeeCode: "E", punchedAt: "2026-12-01T10:00:00Z" }],
    ["calculateAttendance", { from: "2026-12-01", to: "2026-12-02" }],
    ...["add", "ignore", "restore"].map(action => ["saveCorrection", { action, values }]),
    ["createLeaveRequest", { own: true, leaveTypeId: "cl", dayPart: "SHORT", from: "2026-12-01", to: "2026-12-01", reason: "Travel" }],
    ["approveLeave", { id: "l" }], ["rejectLeave", { id: "l", note: "Cannot approve" }], ["cancelLeave", { own: true, id: "l" }],
  ]) {
    await assert.rejects(run(name, body), { status: 409, message: /Attendance month 2026-12 is closed/, details: { months: [month] } });
  }
});

test("attendance date selection loads the same employee's timeline and handles an empty day", async t => {
  const calls = [];
  const row = { id: "day", employee: { id: "employee" }, date: "2026-12-31" };
  const detail = { ...row, punchTimeline: [{ punchId: "entry" }] };
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/auth/login")) return Response.json({ success: true, data: { user: { id: "u" }, accessToken: "test" } });
    calls.push(url.split("/api/v1")[1]);
    const data = url.endsWith("/attendance/day") ? detail : url.includes("2026-12-31") ? [row] : [];
    return Response.json({ success: true, data });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => store.dispatch(api.util.resetApiState()));
  const load = date => store.dispatch(api.endpoints.attendanceDetail.initiate({
    collection: "attendance", employeeId: "employee", date,
  })).unwrap();
  assert.deepEqual(await load(row.date), detail);
  assert.equal(await load("2027-01-01"), null);
  assert.deepEqual(calls, [
    "/attendance?employeeId=employee&from=2026-12-31&to=2026-12-31&pageSize=1",
    "/attendance/day",
    "/attendance?employeeId=employee&from=2027-01-01&to=2027-01-01&pageSize=1",
  ]);
});
