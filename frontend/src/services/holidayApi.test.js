import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { holidayApi as api, holidayError, filterError } from "./holidayApi.js";
import { login, readStatus } from "./team.js";

const body = { date: "2028-02-29", name: "Spring Day", description: null };
const holiday = { ...body, id: "h" };

test("holiday form and inclusive range validation", () => {
  assert.equal(holidayError(body), undefined);
  for (const change of [{ name: " x " }, { name: "x".repeat(121) }, { name: "ab\0" },
    { description: "a".repeat(501) }, { date: "2027-02-29" }, { date: "2101-01-01" }, { date: "1999-12-31" }]) {
    assert.ok(holidayError({ ...body, ...change }));
  }
  const from = "2028-01-01";
  assert.equal(filterError({ from, to: "2028-12-31" }), undefined);
  for (const to of ["", "2027-12-31", "2029-01-01"]) assert.ok(filterError({ from, to }));
});

test("holiday contracts, active cache refresh, conflicts and diagnostics", async t => {
  const calls = [];
  let failure;
  const impact = { attendanceDaysUpdated: 3 };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: { user: { id: "u" }, accessToken: "test" } });
    const path = url.split("/api/v1")[1];
    calls.push([options.method, path, options.body && JSON.parse(options.body)]);
    if (failure) return Response.json(failure, { status: failure.status });
    const data = path.endsWith("/status") ? { module: "holidays", persistence: "ready" }
      : path.includes("?") ? [holiday] : options.method === "GET" ? holiday : { ...holiday, impact };
    return Response.json({ success: true, data });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => store.dispatch(api.util.resetApiState()));
  async function run(name, arg) {
    const result = await store.dispatch(api.endpoints[name].initiate(arg)).unwrap();
    await Promise.all(store.dispatch(api.util.getRunningQueriesThunk()));
    return result;
  }
  const range = { from: body.date, to: body.date };
  await assert.rejects(run("getHolidays", { year: 2028, ...range }));
  assert.deepEqual(await run("getHolidays", { year: 2028 }), [holiday]);
  await run("getHolidays", range);
  assert.deepEqual(await run("getHolidayById", "h"), holiday);
  assert.deepEqual(calls.map(c => c.slice(0, 2)), [
    ["GET", "/holidays?year=2028"], ["GET", "/holidays?from=2028-02-29&to=2028-02-29"], ["GET", "/holidays/h"],
  ]);
  const refreshed = [];
  const related = ["AttendanceDay", "AttendanceMonth", "LeaveRequest", "LeaveBalance"];
  api.injectEndpoints({ endpoints: builder => ({
    holidayCacheProbe: builder.query({
      queryFn(tag) {
        refreshed.push(tag);
        return { data: tag };
      },
      providesTags: (_, __, tag) => [tag],
    }),
  }) });
  for (const tag of related) await run("holidayCacheProbe", tag);
  for (const [endpoint, arg, expected] of [
    ["createHoliday", { ...body, category: "unused" }, ["POST", "/holidays", body]],
    ["updateHoliday", { id: "h", description: null }, ["PATCH", "/holidays/h", { description: null }]],
    ["deleteHoliday", "h", ["DELETE", "/holidays/h", undefined]],
  ]) {
    calls.length = 0;
    refreshed.length = 0;
    assert.deepEqual((await run(endpoint, arg)).impact, impact);
    assert.deepEqual(refreshed.sort(), [...related].sort());
    assert.deepEqual(calls[0], expected);
    assert.equal(calls.length, 4);
    assert.ok(calls.slice(1).every(c => c[0] === "GET"));
  }
  for (failure of [
    { status: 409, message: "Already a holiday" },
    { status: 409, message: "Closed", details: { months: ["2028-02"] } },
    { status: 422, message: "Validation failed", details: { fieldErrors: { name: ["Invalid name"] } } },
  ]) {
    calls.length = 0;
    await assert.rejects(run("createHoliday", body), error => error.status === failure.status &&
      error.message === (failure.status === 422 ? "Invalid name" : failure.message) &&
      error.details?.months?.[0] === failure.details?.months?.[0]);
    assert.equal(calls.length, 1);
  }
  await assert.rejects(readStatus("holidays"));
  failure = null;
  assert.equal(await readStatus("holidays"), "Persistence: ready");
  assert.equal(calls.at(-1)[1], "/holidays/status");
});
