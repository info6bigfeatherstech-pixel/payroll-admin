import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { Provider } from "react-redux";
import { store } from "../app/store.js";
import { ROLES } from "../auth/permissions.js";

test("Settings separates profile and policy tabs, preserves access and handles workspace states", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "settings-view-test",
      enforce: "pre",
      transform(source, id) {
        if (id.endsWith("/Settings.jsx")) return source.replace('from "react"', 'from "virtual:workspace"');
      },
      resolveId(id) {
        if (id.endsWith("/context/WorkspaceContext")) {
          return "virtual:workspace";
        }
        if (["./Organization", "./Shifts", "../components/leaves/LeaveSettings"].includes(id)) return "virtual:other";
        if (id.startsWith("virtual:")) return id;
      },
      load(id) {
        if (id === "virtual:other") return 'export default () => "Other tab"; export const LeaveTypes = () => "Leave types";';
        if (id === "virtual:workspace") return `
          export const state = {};
          export const useWorkspace = () => state;
          export const useState = initial => [typeof initial === "string" ? state.tab ?? initial : initial, () => {}];
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { default: Settings } = await server.ssrLoadModule("/src/pages/Settings.jsx");
  const { state } = await server.ssrLoadModule("virtual:workspace");
  const render = () => renderToStaticMarkup(createElement(Provider, { store }, createElement(Settings)));
  state.role = ROLES.SUPER_ADMIN;
  assert.match(render(), /Company profile/);
  state.tab = "company";
  state.companyLoading = true;
  state.settingsLoading = true;
  assert.match(render(), /Loading company profile/);
  state.companyLoading = false;
  state.companyError = { message: "Profile denied" };
  state.retryCompany = () => {};
  assert.match(render(), /Profile denied.*Retry/);
  state.companyError = null;
  state.company = { name: "Test Company", id: "company-42", code: "TC42", isActive: true,
    timezone: "Asia/Dubai", createdAt: "2025-01-01T21:00:00Z", updatedAt: "2026-02-01T02:00:00Z" };
  assert.match(render(), /Loading company timezone/);
  state.settingsLoading = false;
  state.settingsError = { message: "Settings access denied" };
  state.retrySettings = () => {};
  assert.match(render(), /Settings access denied.*Retry/);
  state.settingsError = null;
  state.settings = { id: "policy-42", timezone: "Asia/Dubai", attendanceFullDayPercent: 92,
    attendanceShortDayEnabled: false, attendanceRepeatPunchMinutes: 0, attendanceBreakRule: "HALF_SHIFT",
    leaveHourlyEnabled: true, leaveShortCharge: 0.25, payrollDayBasis: "WORKING",
    createdAt: "2024-01-01T00:00:00Z", updatedAt: "2026-02-01T01:00:00Z" };
  state.timezone = state.settings.timezone;
  assert.match(render(), /Company timezone.*Asia\/Dubai/);
  assert.doesNotMatch(render(), /service is currently unavailable|<input|<form/);
  const html = render();
  for (const text of ["Test Company", "company-42", "TC42", "Active", "2 Jan 2025", "policy-42", "Edit timezone", "Last updated"]) {
    assert.ok(html.includes(text), text);
  }
  assert.doesNotMatch(html, /Day thresholds|Leave options|Payroll day basis/);
  state.tab = "attendance";
  assert.match(render(), /Day thresholds.*92%.*Short days.*Disabled.*Punches and breaks.*Half shift.*0 minutes/);
  assert.doesNotMatch(render(), /Company profile|Leave options|Payroll day basis/);
  state.tab = "leave";
  assert.match(render(), /Leave options.*Enabled.*Charges and limits.*0.25 days.*Leave types/);
  assert.doesNotMatch(render(), /Punches and breaks|Payroll day basis/);
  state.tab = "payroll";
  assert.match(render(), /Payroll day basis.*Working days.*Current/);
  assert.doesNotMatch(render(), /Company profile|Leave options|Day thresholds/);
  for (const tab of ["departments", "workingHours"]) {
    state.tab = tab;
    assert.match(render(), /Other tab/);
  }
  state.role = ROLES.HR;
  state.tab = "company";
  assert.doesNotMatch(render(), /Company Settings|Asia\/Dubai/);
  state.tab = "attendance";
  assert.match(render(), /Day thresholds/);
  assert.doesNotMatch(render(), /Edit settings/);
});
