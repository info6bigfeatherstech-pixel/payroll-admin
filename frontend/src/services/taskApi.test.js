import { progressIssue } from "./taskFields.js";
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

test("individual progress validates, preserves filters and refreshes all subscribed task views", async t => {
  const calls = [];
  const other = { id: "other", progressPercent: 80, status: "BLOCKED" };
  let mine = { id: "mine", progressPercent: 0, status: "TODO" };
  let denied = true;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const {pathname, searchParams} = new URL(url);
    if (pathname.endsWith("/login")) return Response.json({success:true, data:{
      user:{id:"session",company:{id:"company"}},accessToken:"test"}});
    if (pathname.endsWith("/logout")) return Response.json({success:true});
    calls.push({pathname, searchParams});
    if (options.method === "PATCH") {
      assert.ok(pathname.endsWith("/tasks/one/progress"));
      assert.deepEqual(JSON.parse(options.body), {status:"IN_PROGRESS",progressPercent:30});
      if (denied) return Response.json({success:false,message:"Only an assignee can update progress"}, {status:403});
      mine = {...mine,...JSON.parse(options.body)};
    }
    const task = {id:"one",status:"BLOCKED",assignees:[mine,other]};
    return Response.json({success:true,data:searchParams.size ? [task] : task,meta:{total:77}});
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  const run = (name, args) => store.dispatch(taskApi.endpoints[name].initiate(args));
  const filters = {page:3,pageSize:10,projectId:"p",assigneeId:"e",departmentId:"d",dueFrom:"2026-01-01",
    dueTo:"2026-01-31",overdue:true,sortBy:"dueDate",sortOrder:"asc"};
  const names = ["myTasks","teamTasks","tasks"];
  for (const name of names) {
    await run(name,filters);
    for (const [key,value] of Object.entries(filters)) assert.equal(calls.at(-1).searchParams.get(key),String(value));
  }
  await run("task","one");
  const args = {id:"one",status:"IN_PROGRESS",progressPercent:30,employeeId:"other"};
  for (const progressPercent of [-1,101,1.5,"",null]) {
    assert.equal((await run("updateTaskProgress",{...args,progressPercent})).error.status,400);
  }
  assert.equal((await run("updateTaskProgress",{...args,status:"CANCELLED"})).error.status,400);
  assert.equal(calls.length,4);
  assert.equal((await run("updateTaskProgress",args)).error.status,403);
  assert.equal(calls.length,5);
  denied = false;
  const result = await run("updateTaskProgress",args).unwrap();
  await Promise.all(store.dispatch(taskApi.util.getRunningQueriesThunk()));
  assert.equal(calls.length,10);
  assert.deepEqual(result.assignees,[{id:"mine",progressPercent:30,status:"IN_PROGRESS"},other]);
  assert.deepEqual(taskApi.endpoints.task.select("one")(store.getState()).data,result);
  for (const name of names) {
    const cached = taskApi.endpoints[name].select(filters)(store.getState()).data;
    assert.equal(cached.meta.total,77);
    assert.deepEqual(cached.data[0],result);
  }
});

test("progress accepts both boundaries and all writable statuses", () => {
  for (const status of ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"]) {
    for (const percent of [0, "100"]) assert.equal(progressIssue(status, percent), undefined);
  }
});

test("project edits refresh embedded project fields and project assignments refresh task activity", async t => {
  let active = true;
  let events = 0;
  const ok = data => Response.json({ success: true, data });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url).pathname.split("/api/v1")[1];
    if (path === "/auth/login") return ok({ user: { id: "u", company: { id: "c" } }, accessToken: "test" });
    if (path === "/auth/logout") return ok(null);
    if (path === "/tasks/projects/p" && options.method === "DELETE") active = false;
    if (path === "/tasks/t/assignees") events++;
    if (path === "/tasks/t/activity") return ok(Array(events).fill("ASSIGNEE_ADDED"));
    const task = { id: "t", project: { id: "p", isActive: active } };
    return ok(path === "/tasks" ? [task] : task);
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  const run = (name, args) => store.dispatch(taskApi.endpoints[name].initiate(args)).unwrap();
  const cached = (name, args) => taskApi.endpoints[name].select(args)(store.getState()).data;
  const settle = () => Promise.all(store.dispatch(taskApi.util.getRunningQueriesThunk()));
  await run("taskActivity", "t");
  await run("assignProjectTask", { id: "p", taskId: "t", employeeIds: ["e"] });
  await settle();
  assert.equal(cached("taskActivity", "t").length, 1);
  await run("tasks", {});
  await run("task", "t");
  await run("projectTasks", "p");
  await run("deactivateProject", { id: "p" });
  await settle();
  for (const task of [cached("tasks", {}).data[0], cached("task", "t"), cached("projectTasks", "p")[0]]) {
    assert.equal(task.project.isActive, false);
  }
});
