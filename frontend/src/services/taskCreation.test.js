import test from "node:test";
import assert from "node:assert/strict";
import { store } from "../app/store.js";
import { taskApi } from "./taskApi.js";
import { login, logout } from "./team.js";
import { taskScopes } from "../auth/permissions.js";
import { assignment, creation, selectionIssue, submitOnce, teamRecipients } from "../components/tasks/taskRules.js";

const employee = { id: "lead", isActive: true };
const member = { id: "member", isActive: true };
const project = { id: "p", isActive: true, manager: { id: "manager" }, leads: [{ employee }],
  members: [{ employee: member, lead: employee }, { employee: { id: "other", isActive: true } }] };
const options = { role: "team_lead", employee, project, people: [employee, member], departments: [{ id: "d", isActive: true }] };
const values = { title: "  Review   plan ", description: "", priority: "MEDIUM", ...assignment("PERSONAL") };

test("six roles, personal linkage and switching scopes clear incompatible fields", () => {
  for (const role of ["super_admin", "hr"]) assert.deepEqual(taskScopes(role), ["USERS", "PERSONAL", "TEAM", "DEPARTMENT"]);
  for (const role of ["team_lead", "manager"]) assert.deepEqual(taskScopes(role), ["PERSONAL", "USERS", "TEAM"]);
  assert.deepEqual(taskScopes("employee"), ["PERSONAL"]);
  assert.deepEqual(taskScopes("platform_admin"), []);
  const switched = { ...values, projectId: "p", assigneeIds: ["old"], ...assignment("PERSONAL") };
  assert.deepEqual(creation(switched, options).body, { title: "Review plan", priority: "MEDIUM", assignScope: "PERSONAL" });
  assert.ok(creation(values, { ...options, employee: null }).error);
  for (const patch of [{ title: " " }, { title: "a".repeat(161) }, { description: "a".repeat(4001) },
    { priority: "bad" }, { startDate: "2026-02-30" }, { startDate: "2026-02-02", dueDate: "2026-02-01" }]) {
    assert.ok(creation({ ...values, ...patch }, options).error);
  }
});

test("team hierarchy, required projects, active departments and multiple employee eligibility", () => {
  const team = { ...values, ...assignment("TEAM", "p") };
  assert.deepEqual(teamRecipients(project, "team_lead", employee), [member]);
  assert.equal(teamRecipients(project, "manager", project.manager).length, 3);
  assert.equal(creation(team, options).body.projectId, "p");
  assert.ok(creation(team, { ...options, role: "employee" }).error);
  assert.ok(creation(team, { ...options, project: { ...project, isActive: false } }).error);
  const users = { ...team, assignScope: "USERS", assigneeIds: ["member", "lead"] };
  assert.deepEqual(creation(users, options).body.assigneeIds, users.assigneeIds);
  assert.ok(creation({ ...users, projectId: "" }, options).error);
  assert.ok(creation({ ...users, assigneeIds: ["inactive"] }, options).error);
  const department = { ...values, ...assignment("DEPARTMENT"), departmentId: "d" };
  assert.ok(creation(department, options).error);
  assert.equal(creation(department, { ...options, role: "hr" }).body.departmentId, "d");
  assert.ok(creation(department, { ...options, role: "hr", departments: [] }).error);
  const people = Array.from({length: 51}, (_, id) => ({ id, isActive: true }));
  const ids = people.map(person => person.id);
  assert.equal(selectionIssue(ids.slice(1), people), undefined);
  assert.match(selectionIssue(ids, people), /50/);
  assert.match(selectionIssue([1, 1], people), /once/);
  assert.ok(selectionIssue([], people));
  assert.ok(selectionIssue([1], [{ id: 1, isActive: false }]));
});

test("duplicate submissions are blocked until completion and only success closes the form", async () => {
  let calls = 0;
  const lock = { current: false };
  const created = [];
  const send = async () => ({ data: ++calls });
  await Promise.all([1, 2].map(() => submitOnce(lock, send, id => created.push(id))));
  assert.deepEqual(created, [1]);
  assert.equal(await submitOnce(lock, async () => ({ error: "bad" }), () => created.push(2)), "bad");
  assert.deepEqual(created, [1]);
  assert.equal(lock.current, false);
});

test("eligibility, creation, partial adds, removal, validation details and task cache refresh", async t => {
  const calls = [];
  const ok = data => Response.json({ success: true, data });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = url.split("/api/v1")[1];
    if (path === "/auth/login") return ok({ user: { id: "u", company: { id: "c" } }, accessToken: "test" });
    if (path === "/auth/logout") return ok(null);
    assert.ok(options.headers.Authorization);
    const body = options.body && JSON.parse(options.body);
    calls.push([options.method, path, body]);
    if (body?.title === "bad" || body?.employeeId === "duplicate") return Response.json({ success: false,
      message: "Invalid", details: { fieldErrors: { title: ["Invalid title"] } } }, { status: body.title ? 422 : 409 });
    return ok(path.includes("?page=") || path.startsWith("/tasks/assignees") ? [member] : { id: "one" });
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  const run = (name, args) => store.dispatch(taskApi.endpoints[name].initiate(args)).unwrap();
  const settle = () => Promise.all(store.dispatch(taskApi.util.getRunningQueriesThunk()));
  assert.deepEqual(await run("taskAssignees", { projectId: "p", departmentId: "ignored" }), [member]);
  await run("taskAssignees");
  assert.deepEqual(calls.map(row => row[1]), ["/tasks/assignees?projectId=p", "/tasks/assignees"]);
  await run("tasks", {});
  await run("task", "one");
  await assert.rejects(run("createTask", { title: "bad" }), { status: 422, details: { fieldErrors: { title: ["Invalid title"] } } });
  const body = creation(values, options).body;
  await run("createTask", body);
  await settle();
  assert.deepEqual(calls[5], ["POST", "/tasks", body]);
  assert.equal(calls.length, 8);
  await assert.rejects(run("addTaskAssignees", { id: "one", employeeIds: ["a", "a", "duplicate", "c"] }),
    { status: 409, completed: ["a"], employeeId: "duplicate" });
  await settle();
  assert.deepEqual(calls.slice(8, 10), [["POST", "/tasks/one/assignees", {employeeId:"a"}],
    ["POST", "/tasks/one/assignees", {employeeId:"duplicate"}]]);
  assert.equal(calls.length, 12);
  await run("removeTaskAssignee", { id: "one", employeeId: "a" });
  await settle();
  assert.deepEqual(calls[12], ["DELETE", "/tasks/one/assignees/a", undefined]);
  assert.equal(calls.length, 15);
});