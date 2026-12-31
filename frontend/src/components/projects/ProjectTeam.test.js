import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { ROLES } from "../../auth/permissions.js";

test("team renders project groups, role-specific actions, removal guards and request states", async t => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "team-workspace",
      enforce: "pre",
      resolveId(id) { if (id.endsWith("/WorkspaceContext")) return "virtual:team-workspace"; },
      load(id) {
        if (id === "virtual:team-workspace") return "export const state = {}; export const useWorkspace = () => state;";
      },
    }],
  });
  t.after(() => server.close());
  const { default: Team } = await server.ssrLoadModule("/src/components/projects/ProjectTeam.jsx");
  const { state } = await server.ssrLoadModule("virtual:team-workspace");
  const { ProjectResult } = await server.ssrLoadModule("/src/components/projects/ProjectOverview.jsx");
  const person = id => ({ id, fullName: id, employeeCode: id, isActive: true });
  const lead = person("First"), other = person("Second");
  const project = { manager: person("Manager"), isActive: true,
    leads: [{ id: "a", employee: lead }, { id: "b", employee: other }],
    members: [{ id: "m", employee: person("Contributor"), lead: other }] };
  const screen = (props = {}) => renderToStaticMarkup(createElement(Team, { project: { ...project, ...props } }));
  for (const role of Object.values(ROLES)) {
    state.role = role;
    state.employee = project.manager;
    const html = screen();
    assert.match(html, /First.*No members assigned.*Second.*Contributor/s);
    for (const label of ["Add Team Lead", "Remove Team Lead", "Add Member", "Transfer Member", "Remove Member"]) {
      assert.equal(html.includes(label), [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER].includes(role), role + label);
    }
  }
  state.role = ROLES.MANAGER;
  state.employee = other;
  assert.doesNotMatch(screen(), /Add Team Lead|Remove Member/);
  state.employee = project.manager;
  assert.match(screen(), /<button[^>]*disabled=""[^>]*>[^]*?Remove Team Lead/);
  assert.doesNotMatch(screen({ isActive: false }), /Add Team Lead|Remove Member/);
  assert.match(screen({ leads: [], members: [] }), /No team leads assigned/);
  const result = query => renderToStaticMarkup(createElement(ProjectResult, { query }));
  assert.match(result({}), /Loading projects/);
  assert.match(result({ error: { message: "Unavailable" } }), /Unavailable.*Retry/);
});
