import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { Provider } from "react-redux";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { createServer } from "vite";

// Exercise App and AppRoutes with real React Router matching. Replace browser
// history and data-fetching screens so redirects can be followed in Node.
test("direct URL guards use the authenticated workspace and terminate redirects", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "route-test",
      enforce: "pre",
      transform(source, id) {
        if (id.endsWith(".jsx")) return source.replace('from "react"', 'from "virtual:react"')
          .replace('from "react-router-dom"', 'from "virtual:router"');
      },
      resolveId(id, importer) {
        if (id.includes("/pages/platform/")) return;
        if (id.startsWith("virtual:")) return id;
        if (!importer?.endsWith(".jsx")) return;
        if (id.endsWith("/services/team") || id.endsWith("/context/WorkspaceContext")) return "virtual:session";
        if (id.endsWith("/AdminLayout")) return "virtual:layout";
        if (id.endsWith("/Dashboard") || id.endsWith("/PlatformDashboard")) return;
        if (importer.endsWith("/PlatformDashboard.jsx") && id.endsWith("/workforce")) return;
        if (id.endsWith("/dashboard/EmployeeWork")) return;
        if (id.includes("/components/dashboard/")) return "virtual:screen/" + id.split("/").at(-1);
        if (id.includes("/components/attendance/") || /\/(workforce|departmentApi|attendanceApi|leaveApi|taskApi|projectApi|holidayApi)$/.test(id)) return "virtual:queries";
        if (id.includes("/pages/") || id.endsWith("/Unavailable")) return "virtual:screen/" + id.split("/").at(-1);
      },
      load(id) {
        if (id === "virtual:react") return `
          export { useEffect, useState, useRef } from "react";
          import { useSyncExternalStore as useStore } from "react";
          export const useSyncExternalStore = (subscribe, snapshot) => useStore(subscribe, snapshot, snapshot);
        `;
        if (id === "virtual:router") return `
          export { Routes, Route, Link, NavLink, Outlet, useOutletContext, useParams } from "react-router-dom";
          export const BrowserRouter = ({ children }) => children;
          export const Navigate = ({ to, replace }) => replace ? "redirect:" + to : "unexpected push";
        `;
        if (id === "virtual:layout") return 'export { Outlet as default } from "react-router-dom"';
        if (id === "virtual:queries") return `
          const pending = () => ({ isLoading: true });
          export { pending as useRecordsQuery, pending as useGetDepartmentsQuery,
            pending as useRecentAttendanceQuery, pending as useSelfHistoryQuery,
            pending as useMyTasksQuery, pending as useProjectsQuery, pending as useGetHolidaysQuery,
            pending as useLeaveBalancesQuery, pending as useLeaveRequestsQuery };
          export const PhaseBadge = () => null, RecordDetails = () => null;
        `;
        if (id === "virtual:session") return `
          import { workspaceIdentity } from "/src/context/workspaceIdentity.js";
          let user, link;
          export const setLink = value => { link = value };
          export const setUser = value => { user = value };
          export const getUser = () => user;
          export const subscribe = () => () => {};
          export const refreshSession = () => {};
          export const logout = () => {};
          export const WorkspaceProvider = ({ children }) => children;
          export const useWorkspace = () => ({ user, ...workspaceIdentity(user), timezone: "UTC", activeEmployeeId: "linked", employee: { fullName: "Linked User" }, ...link });
        `;
        if (id.startsWith("virtual:screen/")) return `
          export default props => props.passwordRequired ? "password" : props.limited ? "limited" : "${id.split("/").at(-1)}";
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const { setUser, setLink } = await server.ssrLoadModule("virtual:session");
  const session = await server.ssrLoadModule("/src/services/team.js");
  const { store } = await server.ssrLoadModule("/src/app/store.js");
  const { platformApi } = await server.ssrLoadModule("/src/services/platformApi.js");
  function render(url) {
    return renderToStaticMarkup(createElement(Provider, { store },
      createElement(StaticRouter, { location: url }, createElement(App))));
  }
  const { default: Navbar } = await server.ssrLoadModule("/src/components/layout/Navbar.jsx");
  const { default: Sidebar } = await server.ssrLoadModule("/src/components/layout/Sidebar.jsx");
  const layout = (component, props = {}, location = "/") => renderToStaticMarkup(
    createElement(StaticRouter, { location }, createElement(component, props)));
  const links = html => [...html.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  const company = { id: "company", name: "LongCompanyName".repeat(7), code: "WORKSPACE_01" };
  const staff = ["/", "/employees", "/departments", "/shifts", "/attendance", "/holidays", "/month-closing", "/projects", "/tasks", "/payroll",
    "/leaves", "/reports", "/access", "/settings"];
  const menus = {
    ADMIN: staff,
    HR: staff,
    MANAGER: ["/", "/employees", "/departments", "/projects", "/tasks/team", "/employee/tasks", "/employee/team", "/shifts", "/attendance",
      "/employee/self-history", "/holidays", "/leaves", "/employee/leave-request", "/employee/profile", "/settings"],
    TEAM_LEAD: ["/", "/projects", "/tasks/team", "/employee/tasks", "/employee/self-history", "/holidays", "/employee/leave-request", "/employee/profile", "/settings"],
    EMPLOYEE: ["/", "/projects", "/employee/tasks", "/employee/self-history", "/holidays", "/employee/leave-request", "/employee/profile", "/settings"],
  };
  for (const [code, paths] of Object.entries(menus)) {
    await t.test(code + " company identity and authorized sidebar links", () => {
      setUser({ id: "user", email: "user@example.org", role: { code }, company });
      const header = layout(Navbar);
      const mobile = layout(Sidebar, { mobileOpen: true });
      const collapsed = layout(Sidebar, { collapsed: true });
      for (const html of [header, mobile]) {
        assert.ok(html.includes(company.name));
        assert.ok(html.includes(company.code));
      }
      assert.match(header, /<h1[^>]*class="truncate/);
      assert.deepEqual(links(mobile), paths);
      assert.deepEqual(links(collapsed), paths);
      assert.ok(!collapsed.includes(company.name));
    });
  }
  await t.test("missing identity falls back to the workspace label", () => {
    setUser({ id: "user", email: "user@example.org", role: { code: "HR" }, company: null });
    assert.match(layout(Navbar), /HR Workspace/);
    assert.doesNotMatch(layout(Sidebar), /undefined|null/);
  });
  await t.test("platform uses only platform navigation and account links", () => {
    setUser({ id: "p", role: { code: "PLATFORM_ADMIN" }, company: null });
    assert.match(layout(Navbar), /Platform Admin Workspace/);
    assert.doesNotMatch(layout(Navbar), /Search anything/);
    const paths = ["/platform", ...["companies","database","services","licenses","infrastructure","plans","analytics","alerts","security","support","settings"].map(p => "/platform/" + p), "/account"];
    for (const path of paths) {
      const sidebar = layout(Sidebar, { mobileOpen: true }, path);
      assert.deepEqual(links(sidebar), paths);
      assert.match(sidebar, /Overview.*Companies.*Profile/s);
      assert.doesNotMatch(sidebar, /Manage your workforce|Employees|Attendance/);
      assert.equal(sidebar.match(/aria-current="page"/g)?.length, 1);
      assert.deepEqual(links(layout(Sidebar, { collapsed: true }, path)), paths);
    }
    for (const path of paths.slice(0,-1)) assert.match(render(path), /DEMO DATA/);
    assert.match(render("/platform/companies/PF-1041"), /Kiteforge Labs/);
    for (const path of ["/platform/live", "/platform/directory"]) {
      const html = render(path);
      if (path === "/platform/directory") {
        for (const text of ["Company name or code", "All Companies", "Active", "Inactive", "Company Name",
          "Company Code", "Registration Date", "Last Updated", "Ascending", "Descending", "Per page", "Loading companies"]) {
          assert.ok(html.includes(text), text);
        }
      } else assert.doesNotMatch(html, /Search companies/);
      assert.deepEqual(links(html), []);
      assert.ok(!html.includes(company.name) && !html.includes(company.code));
    }
  });
  function check(code, url, expected, overrides = {}) {
    setUser(code && { id: "user", role: { code }, company: code === "PLATFORM_ADMIN" ? null : { id: "company" }, ...overrides });
    const seen = [];
    let result;
    do {
      assert.ok(!seen.includes(url), `${code} redirect loop at ${url}`);
      seen.push(url);
      result = render(url);
      if (result.includes("<h2>Companies</h2>")) result = "CompanyDirectory";
      if (result.includes("<h2>Overview</h2>")) {
        assert.match(result, /Recent company registrations/);
        assert.match(result, /Top 5 by database usage/);
        result = "PlatformDashboard";
      }
      if (result.includes("<h1>Platform Dashboard</h1>")) {
        assert.match(result, /Recent company registrations/);
        assert.match(result, /Total users across companies/);
        assert.match(result, /Unavailable/);
        result = "PlatformDashboard";
      }
      if (result.includes("<h1>Company directory</h1>")) result = "CompanyDirectory";
      if (result.includes("Checking session")) result = "loading";
      if (!result.startsWith("redirect:") && expected.at(-1) === "Dashboard") {
        if (code === "ADMIN") assert.match(result, /Organization Overview/);
        if (code === "HR") assert.match(result, /People Operations Overview/);
        if (["MANAGER", "TEAM_LEAD", "EMPLOYEE"].includes(code)) {
          assert.match(result, /My workspace/);
          assert.match(result, /My Tasks.*Active projects.*Upcoming holidays/s);
          assert.equal(result.includes("PendingLeaveApprovals"), code === "MANAGER");
        }
        result = "Dashboard";
      }
      url = result.slice("redirect:".length);
    } while (result.startsWith("redirect:"));
    assert.deepEqual([...seen.slice(1), result], expected, `${code} at ${seen[0]}`);
  }

  for (const code of ["PLATFORM_ADMIN", "ADMIN", "HR", "MANAGER", "TEAM_LEAD", "EMPLOYEE"]) {
    await t.test(code + " login, root, restored dashboard, denied URL and password priority", async roleTest => {
      const platform = code === "PLATFORM_ADMIN";
      const home = platform ? "/platform" : "/";
      const screen = platform ? "PlatformDashboard" : "Dashboard";
      const user = { id: code, role: { code }, company: platform ? null : { id: "company" } };
      roleTest.mock.method(globalThis, "fetch", async url => {
        if (url.endsWith("/logout")) return Response.json({ success: true, data: null });
        return Response.json({ success: true, data: { user, accessToken: "token" } });
      });
      await session.login({ email: "test@example.org", password: "test", ...(!platform && { companyCode: "CO" }) });
      assert.deepEqual(session.getUser(), user);
      check(code, "/login", [home, screen], session.getUser());
      check(code, "/", platform ? [home, screen] : [screen]);
      check(code, home, [screen]);
      await session.logout();
      check(undefined, home, ["loading"]);
      await session.refreshSession();
      assert.deepEqual(session.getUser(), user);
      check(code, home, [screen], session.getUser());
      check(code, "/platform/companies", platform ? ["CompanyDirectory"] : [home, screen], session.getUser());
      check(code, "/platform/companies", ["password"], { mustChangePassword: true });
      check(code, platform ? "/employees" : "/platform", [home, screen]);
      for (const path of ["/login", "/", "/platform"]) check(code, path, ["password"], { mustChangePassword: true });
      await session.logout();
    });
  }
  await t.test("expired and invalid sessions return to login", async sessionTest => {
    for (const message of ["Refresh token expired", "Invalid refresh token"]) {
      const fetch = sessionTest.mock.method(globalThis, "fetch", async () =>
        Response.json({ success: false, message }, { status: 401 }));
      await assert.rejects(session.refreshSession(), { status: 401, message });
      assert.equal(session.getUser(), null);
      check(session.getUser(), "/platform", ["/login", "AuthPage"]);
      fetch.mock.restore();
    }
  });
  check(null, "/", ["/login", "AuthPage"]);
  check("ADMIN", "/", ["limited"], { role: null });
  check("ADMIN", "/login", ["limited"], { role: undefined });
  check("PLATFORM_ADMIN", "/", ["limited"], { company: { id: "unexpected" } });
  for (const path of ["/platform", "/platform/companies?first=1"]) {
    check("PLATFORM_ADMIN", path, [path === "/platform" ? "PlatformDashboard" : "CompanyDirectory"]);
    for (const code of ["ADMIN", "HR", "MANAGER", "TEAM_LEAD", "EMPLOYEE"]) check(code, path, ["/", "Dashboard"]);
    check(null, path, ["/login", "AuthPage"]);
  }
  for (const path of ["/", "/access", "/employees", "/departments", "/designations", "/settings",
    "/shifts", "/attendance", "/holidays", "/month-closing", "/tasks", "/payroll", "/reports", "/leaves", "/employee/profile"]) {
    check("PLATFORM_ADMIN", path, ["/platform", "PlatformDashboard"]);
  }
  check("PLATFORM_ADMIN", "/account", ["Account"]);
  check("PLATFORM_ADMIN", "/account", ["password"], { mustChangePassword: true });
  check("PLATFORM_ADMIN", "/platform", ["password"], { mustChangePassword: true });
  for (const code of ["ADMIN", "HR"]) check(code, "/month-closing", ["MonthClosing"]);
  for (const code of ["MANAGER", "TEAM_LEAD", "EMPLOYEE"]) check(code, "/month-closing", ["/", "Dashboard"]);
  for (const code of ["ADMIN", "HR", "MANAGER", "TEAM_LEAD", "EMPLOYEE"]) {
    check(code, "/holidays", ["HolidayManagement"]);
    check(code, "/projects", ["Projects"]);
    check(code, "/projects/id", ["ProjectDetails"]);
  }
  check("PLATFORM_ADMIN", "/projects", ["/platform", "PlatformDashboard"]);
  check(null, "/projects", ["/login", "AuthPage"]);
  check(null, "/month-closing", ["/login", "AuthPage"]);
  check("ADMIN", "/access", ["Access"]);
  for (const code of Object.keys(menus)) check(code, "/settings", ["Settings"]);
  check("HR", "/employees", ["Employees"]);
  check("MANAGER", "/leaves", ["TeamLeavePage"]);
  check("EMPLOYEE", "/employee/profile", ["EmployeeProfilePage"]);
  for (const code of ["MANAGER", "TEAM_LEAD", "EMPLOYEE"]) check(code, "/access", ["/", "Dashboard"]);
  await t.test("Team Lead cannot enter self-service without an active link", () => {
    setUser({ id: "lead", role: { code: "TEAM_LEAD" }, company: { id: "company" } });
    try {
      for (const path of ["/", "/employee/profile", "/employee/self-history", "/employee/leave-request"]) {
        setLink({ activeEmployeeId: null, employee: null, employeeError: { status: 404 } });
        assert.match(render(path), /No employee record is linked/);
        setLink({ activeEmployeeId: null, employee: null, employeeInactive: true });
        assert.match(render(path), /employee record is inactive/);
      }
    } finally {
      setLink(undefined);
    }
  });
  check("TEAM_LEAD", "/employee/profile", ["EmployeeProfilePage"]);
  for (const code of ["ADMIN", "HR", "MANAGER", "TEAM_LEAD"]) check(code, "/tasks/team", ["TaskAssignment"]);
  check("EMPLOYEE", "/tasks/team", ["/", "Dashboard"]);
  check("TEAM_LEAD", "/employee/tasks", ["EmployeeTasksPage"]);
  check("EMPLOYEE", "/tasks/id", ["TaskAssignment"]);
  check("PLATFORM_ADMIN", "/tasks/id", ["/platform", "PlatformDashboard"]);
  check("TEAM_LEAD", "/employee/self-history", ["EmployeeSelfHistoryPage"]);
  check("TEAM_LEAD", "/employee/leave-request", ["EmployeeLeavePage"]);
  for (const path of ["/employees", "/departments", "/attendance", "/leaves",
    "/employee/team", "/tasks", "/payroll", "/reports", "/shifts"]) {
    check("TEAM_LEAD", path, ["/", "Dashboard"]);
  }
  check("EMPLOYEE", "/employees", ["/", "Dashboard"]);
  check("ADMIN", "/employees", ["limited"], { company: null });
  check("UNKNOWN", "/platform", ["limited"]);
  check(null, "/employees", ["/login", "AuthPage"]);
  await t.test("platform dashboard displays server totals and recent registrations through the shared API", async apiTest => {
    const user = { id: "p", company: null, role: { code: "PLATFORM_ADMIN" }, fullName: "Test Admin", email: "admin@example.org" };
    setUser(user);
    const fetch = apiTest.mock.method(globalThis, "fetch", async (url, options) => {
      const { pathname, searchParams } = new URL(url);
      if (pathname.endsWith("/login")) return Response.json({ success: true, data: { user, accessToken: "test" } });
      if (pathname.endsWith("/logout")) return Response.json({ success: true, data: null });
      assert.equal(pathname, "/api/v1/companies");
      assert.equal(options.headers.Authorization, "Bearer test");
      assert.equal(searchParams.get("sortBy"), "createdAt");
      assert.equal(searchParams.get("sortOrder"), "desc");
      const filter = searchParams.get("isActive");
      const total = filter === null ? 178 : filter === "true" ? 131 : 47;
      const data = [{ id: "1", name: "Test registration", code: "TEST", timezone: "UTC", isActive: true, createdAt: "2026-01-15T00:00:00Z" }];
      return Response.json({ success: true, data, meta: { total, totalPages: Math.ceil(total / Number(searchParams.get("pageSize"))) } });
    });
    await session.login({});
    assert.match(render("/platform/live"), /Loading companies/);
    const load = args => store.dispatch(platformApi.endpoints.platformCompanies.initiate(args, { subscribe: false })).unwrap();
    await Promise.all([load({ page: 1, pageSize: 5 }), load({ pageSize: 1, isActive: true }), load({ pageSize: 1, isActive: false })]);
    const html = render("/platform/live");
    for (const value of ["178", "131", "47", "Test registration"]) assert.ok(html.includes(value));
    assert.equal(fetch.mock.callCount(), 4);
    store.dispatch(platformApi.util.resetApiState());
    fetch.mock.mockImplementationOnce(async () => Response.json({
      success: true, data: [], meta: { total: 0, totalPages: 0 },
    }));
    await load({ page: 1, pageSize: 5 });
    assert.match(render("/platform/live"), /No companies registered yet/);
    store.dispatch(platformApi.util.resetApiState());
    fetch.mock.mockImplementationOnce(async () => Response.json({
      success: false, message: "Company lookup failed",
    }, { status: 503 }));
    await assert.rejects(load({ page: 1, pageSize: 5 }), { status: 503 });
    assert.match(render("/platform/live"), /Company lookup failed/);
    assert.match(render("/platform/live"), /Retry/);
    await session.logout();
  });
});
