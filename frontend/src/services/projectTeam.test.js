import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { login, logout } from "./team.js";
import { projectApi } from "./projectApi.js";
import { assignmentPool, assignmentRows, availableAssignees, canAssignProjectTask, eligiblePeople, targetLeads } from "../components/projects/projectRules.js";

const manager = { id: "manager" };
const lead = { id: "lead", isActive: true };
const other = { id: "other", isActive: true };
const employee = { id: "employee", isActive: true };
const project = { id: "p", manager, leads: [{ employee: lead }, { employee: other }], members: [{ employee, lead }] };

test("eligibility checks direct reports, login, active state and project-local duplicates", () => {
  const candidate = { id: "new", reportingManager: manager, isActive: true, user: { isActive: true, role: { code: "TEAM_LEAD" } } };
  const noLogin = { ...candidate, id: "noLogin", user: null };
  const disabled = { ...candidate, id: "disabled", user: { ...candidate.user, isActive: false } };
  const rows = [candidate, noLogin, disabled, { ...candidate, id: "inactive", isActive: false },
    { ...candidate, id: "wrong", reportingManager: other }, ...[manager, lead, employee].map(person => ({ ...candidate, id: person.id }))];
  assert.deepEqual(eligiblePeople(project, rows, true), [candidate]);
  assert.deepEqual(eligiblePeople(project, rows, false), [candidate, noLogin, disabled]);
  assert.deepEqual(eligiblePeople({ ...project, manager: null }, rows, false), []);
  assert.equal(eligiblePeople({ ...project, id: "second", members: [] }, rows, false).at(-1).id, employee.id);
  assert.deepEqual(targetLeads({ ...project, leads: [...project.leads, { employee }, { employee: { id: "off", isActive: false } }] }, project.members[0]), [other]);
});

test("team writes use employee IDs and refetch subscribed project and board without fetching another project", async t => {
  const writes = [];
  const reads = {};
  let conflict;
  const root = "/tasks/projects";
  const path = root + "/p";
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const route = new URL(url).pathname.split("/api/v1")[1];
    const ok = data => Response.json({ success: true, data });
    if (route === "/auth/login") return ok({ user: { id: "user", company: { id: "company" } }, accessToken: "test" });
    if (route === "/auth/logout") return ok(null);
    assert.ok(options.headers.Authorization);
    if (options.method === "GET") {
      reads[route] = (reads[route] || 0) + 1;
      return ok(route === root ? [project] : { ...project, name: String(writes.length) });
    }
    if (conflict) return Response.json({ success: false, message: conflict }, { status: 409 });
    writes.push([options.method, route, options.body && JSON.parse(options.body)]);
    return ok(project);
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(projectApi.util.resetApiState()); });
  const run = (name, arg) => store.dispatch(projectApi.endpoints[name].initiate(arg)).unwrap();
  const flush = () => Promise.all(store.dispatch(projectApi.util.getRunningQueriesThunk()));
  assert.deepEqual((await run("project", "p")).members, project.members);
  await run("project", "second");
  await run("projects", {});
  const args = { id: "p", employeeId: "employee", leadEmployeeId: "lead" };
  const operations = [
    ["addProjectLead", "POST", "/leads", { employeeId: "employee" }],
    ["addProjectMember", "POST", "/members", { employeeId: "employee", leadEmployeeId: "lead" }],
    ["transferProjectMember", "PATCH", "/members/employee", { leadEmployeeId: "lead" }],
    ["removeProjectMember", "DELETE", "/members/employee", undefined],
    ["removeProjectLead", "DELETE", "/leads/employee", undefined],
  ];
  for (const [name, method, suffix, body] of operations) {
    await run(name, args);
    await flush();
    assert.deepEqual(writes.at(-1), [method, path + suffix, body]);
    assert.equal(projectApi.endpoints.project.select("p")(store.getState()).data.name, String(writes.length));
  }
  for (const [name, message] of [
    ["addProjectLead", "Project team leads and members must report to the project manager"],
    ["addProjectMember", "This employee is already on the project team"],
    ["removeProjectLead", "Move or remove this team lead's members before removing the team lead"],
  ]) {
    conflict = message;
    await assert.rejects(run(name, args), { status: 409, message });
  }
  await flush();
  assert.deepEqual(reads, { [root]: 6, [path]: 6, [root + "/second"]: 1 });
});

test("project assignment is scoped and excludes inactive and already assigned employees", () => {
  const active = { ...project, isActive: true };
  assert.ok(canAssignProjectTask("manager", manager, active));
  assert.ok(canAssignProjectTask("team_lead", lead, active));
  assert.ok(!canAssignProjectTask("manager", other, active));
  assert.ok(!canAssignProjectTask("employee", employee, active));
  assert.ok(!canAssignProjectTask("team_lead", employee, active));
  assert.ok(!canAssignProjectTask("manager", manager, project));
  assert.deepEqual(availableAssignees([employee, lead, { ...other, isActive: false }], {
    assignees: [{ employee: lead }],
  }), [employee]);
});

test("multi-select sends distinct IDs, scopes options by project and stops after a partial failure", async t => {
  const writes = [];
  const reads = [];
  const ok = data => Response.json({ success: true, data });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = url.split("/api/v1")[1];
    if (path === "/auth/login") return ok({ user: { id: "user", company: { id: "company" } }, accessToken: "test" });
    if (path === "/auth/logout") return ok(null);
    assert.ok(options.headers.Authorization);
    if (options.method === "GET") {
      reads.push(path);
      return ok([]);
    }
    const body = JSON.parse(options.body);
    writes.push([path, body]);
    if (body.employeeId === "blocked") return Response.json({ success: false, message: "Conflict" }, { status: 409 });
    return ok({});
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(projectApi.util.resetApiState()); });
  const run = (name, arg) => store.dispatch(projectApi.endpoints[name].initiate(arg)).unwrap();
  await run("projectEmployeeSearch", "A & B");
  await run("projectTasks", "p");
  assert.deepEqual(reads, ["/employees?search=A+%26+B&isActive=true&pageSize=100&page=1", "/tasks?projectId=p&pageSize=100&page=1"]);
  const args = { id: "p", employeeIds: ["a", "a", "b"] };
  await run("addProjectMembers", { ...args, leadEmployeeId: "lead" });
  await run("assignProjectTask", { ...args, title: " Review " });
  await run("assignProjectTask", { ...args, taskId: "existing" });
  assert.deepEqual(writes, [
    ["/tasks/projects/p/members", { employeeId: "a", leadEmployeeId: "lead" }],
    ["/tasks/projects/p/members", { employeeId: "b", leadEmployeeId: "lead" }],
    ["/tasks", { projectId: "p", title: "Review", assignScope: "USERS", assigneeIds: ["a", "b"] }],
    ["/tasks/existing/assignees", { employeeId: "a" }],
    ["/tasks/existing/assignees", { employeeId: "b" }],
  ]);
  await assert.rejects(run("addProjectMembers", { id: "p", leadEmployeeId: "lead", employeeIds: ["c", "blocked", "d"] }),
    { status: 409, completed: ["c"], employeeId: "blocked" });
  assert.equal(writes.length, 7);
});

test("assignment search preserves selections and restricts lead searches to their members", () => {
  const person = id => ({ id, fullName: id, employeeCode: id, isActive: true });
  const a = person("alpha"), b = person("beta"), lead = person("lead");
  const project = { manager: null, leads: [{employee: lead}], members: [
    { employee: a, lead }, { employee: b, lead: person("other") },
  ] };
  const pool = assignmentPool(project, true);
  assert.deepEqual(assignmentRows(pool, [], "", [a]), []);
  assert.deepEqual(assignmentRows(pool, ["alpha"], "b", [b, person("bad")]), [a, b]);
  assert.deepEqual(assignmentRows(pool, ["alpha"], "", []), [a]);
  const local = assignmentPool(project, false, lead.id);
  assert.deepEqual(assignmentRows(local, [], "A"), [a]);
  assert.deepEqual(assignmentPool(project, false, lead.id, {assignees: [{employee:a}]}), []);
});
