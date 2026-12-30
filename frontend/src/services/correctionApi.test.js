import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { api } from "./api.js";
import { correctionBody } from "./correctionApi.js";
import { login } from "./team.js";
import { ROLES, PERMISSIONS, hasPermission } from "../auth/permissions.js";

const values = { timezone: "Asia/Kolkata", employeeId: "emp", punchId: "punch", date: "2025-01-01", time: "09:30", reason: "  Missed scan  " };

test("correction validation and write permissions", () => {
  for (const reason of ["    a  ", "a".repeat(501)]) {
    assert.throws(() => correctionBody("add", { ...values, reason }), /reason/);
  }
  assert.throws(() => correctionBody("add", { ...values, date: "2099-01-01" }), /future/);
  for (const role of [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER, ROLES.EMPLOYEE]) {
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_CORRECT), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});

test("team and personal correction URLs, action payloads and refresh", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: { user: { id: "u" }, accessToken: "test" } });
    assert.equal(options.headers.Authorization, "Bearer test");
    calls.push([options.method, url.split("/api/v1")[1], options.body && JSON.parse(options.body)]);
    return Response.json({ success: true, data: url.includes("?") ? [] : { id: "c" } });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => { store.dispatch(api.util.resetApiState()); });
  for (const own of [false, true]) {
    const root = own ? "/corrections/me" : "/corrections";
    const filters = { type: "ADD", employeeId: "emp", from: "" };
    await store.dispatch(api.endpoints.corrections.initiate({ own, page: 1, filters })).unwrap();
    assert.equal(calls.at(-1)[1], root + "?page=1&pageSize=10&type=ADD" + (own ? "" : "&employeeId=emp"));
    await store.dispatch(api.endpoints.correctionDetail.initiate({ own, id: "c" })).unwrap();
    assert.equal(calls.at(-1)[1], root + "/c");
  }
  for (const action of ["add", "ignore", "restore"]) {
    calls.length = 0;
    await store.dispatch(api.endpoints.saveCorrection.initiate({ action, values })).unwrap();
    await Promise.all(store.dispatch(api.util.getRunningQueriesThunk()));
    assert.deepEqual(calls[0], ["POST", "/corrections/" + action, action === "add"
      ? { employeeId: "emp", punchedAt: "2025-01-01T04:00:00.000Z", reason: "Missed scan" }
      : { punchId: "punch", reason: "Missed scan" }]);
    assert.equal(calls.filter(([method]) => method === "GET").length, 4);
  }
});
