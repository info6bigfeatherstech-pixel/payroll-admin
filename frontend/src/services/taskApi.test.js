import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { store } from "../app/store.js";
import { taskApi } from "./taskApi.js";
import { login, logout } from "./team.js";
import { canChangeTask, canViewTeamTasks, ROLES } from "../auth/permissions.js";

test("task scopes, paging, detail, PATCH, conflict and successful cancellation refresh", async t => {
  const calls = [];
  let conflict = true;
  const task = { id: "one", title: "Review" };
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const { pathname, search } = new URL(url);
    if (pathname.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "session", company: { id: "company" } }, accessToken: "test" } });
    if (pathname.endsWith("/logout")) return Response.json({ success: true });
    assert.ok(options.headers.Authorization);
    calls.push([options.method, pathname.slice(7) + search, options.body]);
    if (pathname.endsWith("/cancel") && conflict) return Response.json({
      success: false, message: "Conflict", details: { formErrors: ["Already cancelled"] },
    }, { status: 409 });
    return Response.json({ success: true, data: search ? [task] : task, meta: { total: 1 } });
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  const run = (name, args) => store.dispatch(taskApi.endpoints[name].initiate(args));
  for (const [name, suffix] of [["tasks", ""], ["myTasks", "/me"], ["teamTasks", "/team"]]) {
    const result = await run(name, { page: 2, pageSize: 5, search: " a & b ", status: "BLOCKED", priority: "HIGH" });
    assert.equal(result.data.meta.total, 1);
    assert.equal(calls.at(-1)[1], "/tasks" + suffix + "?page=2&pageSize=5&search=a+%26+b&status=BLOCKED&priority=HIGH");
  }
  assert.deepEqual((await run("task", "one")).data, task);
  assert.equal(calls[3][1], "/tasks/one");
  const failure = await run("cancelTask", { id: "one" });
  assert.equal(failure.error.status, 409);
  assert.deepEqual(failure.error.details.formErrors, ["Already cancelled"]);
  assert.equal(calls.length, 5);
  conflict = false;
  for (const name of ["updateTask", "cancelTask"]) {
    const before = calls.length;
    const body = { priority: "HIGH" };
    await run(name, { id: "one", body }).unwrap();
    await Promise.all(store.dispatch(taskApi.util.getRunningQueriesThunk()));
    assert.deepEqual(calls[before], name === "updateTask" ? ["PATCH", "/tasks/one", JSON.stringify(body)] :
      ["POST", "/tasks/one/cancel", undefined]);
    assert.equal(calls.length, before + 5);
  }
});

test("company staff, creators and verified project managers can change active tasks", () => {
  const task = { project: { id: "p" }, createdBy: { id: "creator" } };
  const project = { id: "p", manager: { id: "employee" } };
  for (const role of Object.values(ROLES)) {
    const actor = { role, employee: { id: "employee" }, user: { id: "creator" } };
    assert.equal(canChangeTask(actor, task), role !== ROLES.PLATFORM_ADMIN);
    assert.equal(canChangeTask(actor, { ...task, status: "CANCELLED" }), false);
    actor.user.id = "other";
    assert.equal(canChangeTask(actor, task), ["super_admin", "hr"].includes(role));
    assert.equal(canChangeTask(actor, task, project), ["super_admin", "hr", "manager"].includes(role));
    assert.equal(canViewTeamTasks(role), !["platform_admin", "employee"].includes(role));
  }
});

test("task screens have no local persistence or dummy task store", () => {
  for (const file of ["pages/TaskAssignment", "pages/EmployeeTasksPage", "context/WorkspaceContext",
    "components/tasks/TaskViewModal", "components/tasks/TaskEditModal"]) {
    assert.doesNotMatch(readFileSync(new URL("../" + file + ".jsx", import.meta.url), "utf8"),
      /taskData|localStorage|setTasks|dummyTasks/);
  }
});