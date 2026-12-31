import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { api } from "../services/api.js";
import "../services/attendanceApi.js";
import { login } from "../services/team.js";
import { monthAccess, validMonthText } from "../services/attendanceMonths.js";
import { ROLES, PERMISSIONS, hasPermission } from "../auth/permissions.js";

const month = "2026-11";
const blockers = { missingPunches: { count: 25, items: [
  { id: "p", date: "2026-11-05", employee: { fullName: "Sample Person", employeeCode: "E1" } },
] } };

test("authenticated year and detail subscriptions follow close, blocker conflict and reopen", async t => {
  let status = "READY";
  let blocked = true;
  const reads = [];
  const writes = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = url.split("/api/v1")[1];
    const success = data => Response.json({ success: true, data });
    if (path === "/auth/login") return success({ user: { id: "u" }, accessToken: "token" });
    assert.equal(options.headers.Authorization, "Bearer token");
    if (options.method === "GET") {
      reads.push(path);
      if (path === "/months?year=2025") return success([]);
      if (path === "/months?year=2026") return success([{ month, status, closeNote: "Verified" }]);
      assert.equal(path, "/months/" + month);
      return success({ month, status, blockers: blocked ? blockers : null });
    }
    assert.equal(options.method, "POST");
    writes.push([path, JSON.parse(options.body)]);
    if (blocked) return Response.json({ success: false, message: "Blocked", details: { blockers } }, { status: 409 });
    status = path.endsWith("/close") ? "CLOSED" : "READY";
    return success({ month, status });
  });
  await login({});
  const store = configureStore({ reducer: { [api.reducerPath]: api.reducer }, middleware: get => get().concat(api.middleware) });
  t.after(() => store.dispatch(api.util.resetApiState()));
  const run = (name, arg) => store.dispatch(api.endpoints[name].initiate(arg)).unwrap();
  const year = () => run("attendanceMonths", "2026");
  const detail = () => run("attendanceMonthDetail", month);
  assert.deepEqual(await run("attendanceMonths", "2025"), []);
  assert.equal((await year())[0].closeNote, "Verified");
  assert.deepEqual((await detail()).blockers, blockers);
  await assert.rejects(run("closeMonth", { month }), { status: 409, details: { blockers } });
  assert.equal((await detail()).status, "READY");
  blocked = false;
  for (const closed of [true, false]) {
    if (closed) await run("closeMonth", { month, note: " Checked " });
    else await run("reopenMonth", { month, reason: " Correction " });
    assert.equal(monthAccess([month], [{ currentData: await year() }]).blocked, closed);
    assert.equal((await detail()).status, closed ? "CLOSED" : "READY");
  }
  assert.deepEqual(writes, [["/months/2026-11/close", {}], ["/months/2026-11/close", { note: "Checked" }],
    ["/months/2026-11/reopen", { reason: "Correction" }]]);
  assert.equal(reads.filter(path => path.endsWith("2025")).length, 1);
  assert.equal(reads.filter(path => path.endsWith("2026")).length, 4);
  assert.equal(reads.filter(path => path.endsWith(month)).length, 4);
});

test("trimmed note is optional and reason is required within backend bounds", () => {
  assert.equal(validMonthText("   ", false), true);
  assert.equal(validMonthText("   ", true), false);
  for (const required of [true, false]) {
    for (const n of [4, 5, 500, 501]) assert.equal(validMonthText(" " + "x".repeat(n), required), n >= 5 && n <= 500);
  }
});

test("list filters, states, blockers and role-specific confirmations", async t => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true }, plugins: [{
      name: "month-screen", enforce: "pre",
      resolveId(id) {
        if (id === "virtual:screen" || /\/(WorkspaceContext|attendanceApi)$/.test(id)) return "virtual:screen";
      },
      load(id) {
        if (id === "virtual:screen") return `
          export const state = { timezone: "Asia/Kolkata" };
          export const useWorkspace = () => state;
          export const useAttendanceMonthsQuery = (year, options) => { state.skip = options.skip; return state.list };
          export const useAttendanceMonthDetailQuery = () => state.detail;
          export const useCloseMonthMutation = () => [null, {}];
          export const useReopenMonthMutation = useCloseMonthMutation;
        `;
      },
      transform(source, id) {
        if (id.endsWith("/DirectoryDialog.jsx")) return source.replace(/export default function DirectoryDialog[\s\S]*?export function FormSection/,
          "export default function Dialog({children}) { return children; } export function FormSection");
        if (id.endsWith("/MonthClosing.jsx")) return source.replace('setStatus] = useState("")', 'setStatus] = useState("READY")')
          .replace('select] = useState("")', 'select] = useState("2026-11")');
      },
    }] });
  t.after(() => server.close());
  const { state } = await server.ssrLoadModule("virtual:screen");
  const { default: Page, Confirmation } = await server.ssrLoadModule("/src/pages/MonthClosing.jsx");
  const screen = () => renderToStaticMarkup(createElement(Page));
  const dialog = status => renderToStaticMarkup(createElement(Confirmation, { role: state.role, record: { month, status } }));
  for (const role of Object.values(ROLES)) {
    state.role = role;
    const allowed = [ROLES.SUPER_ADMIN, ROLES.HR].includes(role);
    assert.equal(hasPermission(role, PERMISSIONS.MONTHS_MANAGE), allowed);
    state.list = {};
    assert.match(screen(), allowed ? /Loading months/ : /Access denied/);
    assert.equal(state.skip, !allowed);
    assert.equal(dialog("READY").includes("Confirm Close Month"), allowed);
    assert.equal(dialog("CLOSED").includes("Confirm Reopen Month"), role === ROLES.SUPER_ADMIN);
    if (!allowed) continue;
    state.list.error = { message: "Forbidden" };
    assert.match(screen(), /Forbidden/);
    state.list = { currentData: [{ month: "2026-12", status: "OPEN" }] };
    assert.match(screen(), /No matching months/);
    assert.match(screen(), /Show all months/);
    state.list.currentData.push({ month, status: "READY" });
    state.detail = {};
    assert.match(screen(), /Loading month details/);
    state.detail.error = { message: "Detail failed" };
    assert.match(screen(), /Detail failed/);
    state.detail = { currentData: { month, status: "READY", blockers } };
    assert.match(screen(), /November 2026.*Missing punches.*Showing 1 of 25.*Sample Person/s);
    assert.match(screen(), /aria-pressed="false">All months<span[^>]*>2<\/span>/);
    assert.match(screen(), /aria-pressed="true">Ready<span[^>]*>1<\/span>/);
    assert.match(screen(), /aria-expanded="true"/);
    assert.doesNotMatch(screen(), /December 2026/);
  }
});
