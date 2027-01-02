import { StaticRouter } from "react-router-dom/server.js";
import { Routes, Route } from "react-router-dom";
import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { ROLES } from "../auth/permissions.js";

test("employee page loads by route ID, avoids duplicate back links and limits editing by role", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "employee-page-fixtures", enforce: "pre",
      resolveId(id) {
        if (/\/(WorkspaceContext|workforce|MonthlyHistory|EmployeeCrudForm|ShiftDialog|shifts|departmentApi)$/.test(id)) {
          return "virtual:employee";
        }
      },
      load(id) {
        if (id === "virtual:employee") return `
          export const state = { timezone: "Asia/Kolkata" };
          export const useCurrentShiftQuery = ({employeeId}) => {
            state.employeeId = employeeId;
            return state.current;
          };
          export const useShiftPageQuery = (_, {skip}) => skip ? {} : state.latest;
          export const useWorkspace = () => state;
          export const useRecordQuery = args => { state.args = args; return state.query; };
          export default function History({subject}) { return "Calendar for " + subject.id; }
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { default: Page } = await server.ssrLoadModule("/src/pages/EmployeeDetails.jsx");
  const { state } = await server.ssrLoadModule("virtual:employee");
  const render = () => renderToStaticMarkup(createElement(StaticRouter, { location: "/employees/emp?isActive=false" },
    createElement(Routes, null, createElement(Route, { path: "/employees/:employeeId", element: createElement(Page) }))));
  state.role = ROLES.MANAGER;
  state.query = {};
  assert.match(render(), /Loading employee/);
  assert.deepEqual(state.args, { type: "TeamEmployee", id: "emp" });
  state.query = { error: { message: "Forbidden" } };
  assert.match(render(), /Forbidden.*Retry/);
  state.query = { currentData: { id: "emp", fullName: "Test Employee", employeeCode: "EMP-1",
    department: { name: "Support" }, currentShift: { name: "Morning", effectiveFrom: "2027-01-01" } } };
  const shift = { name: "Morning", code: "AM", startTime: "09:00", endTime: "18:00",
    weeklyOffNames: ["Sunday"], breakMinutes: 30, graceMinutes: 5 };
  state.query.currentData.isActive = true;
  state.current = { currentData: { assignment: { shift, effectiveFrom: "2027-01-01" } } };
  const readOnly = render();
  assert.match(readOnly, /<h1[^>]*>Test Employee<\/h1>/);
  assert.equal(readOnly.split("Test Employee").length, 2);
  assert.match(readOnly, /href="#employee-attendance"/);
  assert.match(readOnly, /Joined on/);
  assert.equal(state.employeeId, "emp");
  assert.match(readOnly, /Shift details.*09:00.*18:00.*30 min.*5 min.*Sunday/);
  assert.doesNotMatch(readOnly, /Change shift|Assign shift/);
  assert.doesNotMatch(readOnly, /Back to employees/);
  assert.match(readOnly, /Test Employee.*Support.*Morning.*2027-01-01.*Contact details.*Calendar for emp/);
  assert.doesNotMatch(readOnly, /Edit employee/);
  for (state.role of [ROLES.SUPER_ADMIN, ROLES.HR]) {
    assert.match(render(), /Edit employee.*Change shift/);
  }
  state.query.currentData.currentShift = null;
  state.current = { currentData: null };
  state.latest = { currentData: { data: [{ shift: { ...shift, name: "Evening" }, effectiveFrom: "2099-01-01" }] } };
  assert.match(render(), /Assign shift.*Shift unassigned.*Scheduled shift.*Evening.*2099-01-01/);
  state.query.currentData.isActive = false;
  assert.doesNotMatch(render(), /Change shift|Assign shift/);
  state.current = { error: { message: "Shift unavailable" } };
  assert.match(render(), /Shift unavailable.*Retry/);
});
