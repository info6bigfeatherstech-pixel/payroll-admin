import test from "node:test";
import assert from "node:assert/strict";
import { StaticRouter } from "react-router-dom/server.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { ROLES } from "../auth/permissions.js";

test("employee dashboard shows personal work, attendance and independent query states", async t => {
  t.mock.method(Date, "now", () => Date.parse("2027-12-31T12:00:00Z"));
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "dashboard-data", enforce: "pre",
      resolveId(id) {
        if (/\/(WorkspaceContext|attendanceApi|AttendanceDialogs|PendingLeaveApprovals|taskApi|projectApi|holidayApi|leaveApi)$/.test(id)) return "virtual:dashboard";
      },
      load(id) {
        if (id === "virtual:dashboard") return `
          export const state = { timezone: "Asia/Kolkata", user: {id:"u"}, employee: {fullName:"Test Employee"},
            tasks: {}, holidays: {}, projects: {}, leaveCalls: [] };
          export const useWorkspace = () => state;
          export const useMyTasksQuery = args => state.tasks[args.status] || {};
          export const useProjectsQuery = args => { state.projectArgs = args; return state.projects; };
          export const useGetHolidaysQuery = args => { state.range = args; return state.holidays; };
          export const useRecentAttendanceQuery = (_, options) => {
            state.recentOptions = options;
            return { currentData: state.records || [] };
          };
          export const useSelfHistoryQuery = (_, options) => {
            state.historyOptions = options;
            return { currentData: { summary: { counts: { ABSENT: 0 }, workedMinutes: 0 } } };
          };
          export const useLeaveBalancesQuery = args => { state.leaveCalls.push(args); return {}; };
          export const useLeaveRequestsQuery = args => { state.leaveCalls.push(args); return state.leave || {}; };
          export default function Approvals() { return "Approvals"; }
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { default: Page } = await server.ssrLoadModule("/src/pages/EmployeeDashboard.jsx");
  const { state } = await server.ssrLoadModule("virtual:dashboard");
  const render = () => renderToStaticMarkup(createElement(StaticRouter, { location: "/" }, createElement(Page)));
  state.role = ROLES.EMPLOYEE;
  assert.match(render(), /Loading tasks/);
  for (const options of [state.recentOptions, state.historyOptions]) {
    assert.equal(options.refetchOnMountOrArgChange, true);
    assert.ok(!options.pollingInterval);
  }
  const page = (data, total = data.length) => ({ currentData: { data, meta: { total } } });
  state.tasks = { TODO: page([]), IN_PROGRESS: page([]), BLOCKED: page([]) };
  state.projects = page([]);
  state.holidays = { currentData: [] };
  assert.match(render(), /No open tasks.*No active projects.*No holidays/);
  assert.deepEqual(state.range, { from: "2027-12-31", to: "2028-03-29" });
  assert.equal(state.projectArgs.status, "true");
  state.tasks.TODO = page([{ id: "a", title: "Later task", status: "TODO", priority: "LOW", progressPercent: 0 }], 12);
  state.tasks.BLOCKED = page([{ id: "b", title: "First task", status: "BLOCKED", priority: "HIGH", overdue: true, dueDate: "2027-12-30", progressPercent: 35 }]);
  state.records = [{ id: "r", date: "2027-12-31", status: "Present", shift: { name: "Morning", startTime: "09:00", endTime: "17:00" } }];
  state.projects = page([{ id: "p", name: "Project One" }]);
  state.holidays.currentData = [{ id: "h", name: "Winter Day", date: "2028-01-01", weekdayName: "Saturday" }];
  state.leave = page([{id: "l", leaveType: { name: "Annual leave" }, from: "2028-01-03", to: "2028-01-03"}]);
  const html = render();
  assert.match(html, /Morning.*09:00.*17:00/);
  assert.match(html, /My Tasks.*To Do.*>12<.*tasks\/b.*First task.*Overdue.*35%.*Later task/);
  assert.match(html, /projects\/p.*Project One.*Winter Day.*Annual leave/);
  assert.ok(state.leaveCalls.every(args => args.own && args.userId === "u"));
  assert.doesNotMatch(html, /Workspace shortcuts|My profile|My team|Approvals/);
  state.tasks.TODO = { error: {} };
  assert.match(render(), /Tasks unavailable.*Retry.*Project One/);
  state.role = ROLES.MANAGER;
  state.leaveCalls = [];
  const manager = render();
  assert.match(manager, /Approvals/);
  assert.doesNotMatch(manager, /Workspace shortcuts|My team/);
  assert.equal(state.leaveCalls.length, 2);
  assert.ok(state.leaveCalls.every(args => args.own && args.userId === "u"));
});
