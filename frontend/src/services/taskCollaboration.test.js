import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { store } from "../app/store.js";
import { taskApi } from "./taskApi.js";
import { login, logout } from "./team.js";
import { collaborationAccess, safeProof } from "./taskCollaboration.js";

test("collaboration sends only validated fields and refreshes subscribed detail and activity once", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "session", company: { id: "company" } }, accessToken: "test" } });
    if (path.endsWith("/logout")) return Response.json({ success: true });
    assert.ok(options.headers.Authorization);
    calls.push([options.method, path.split("/tasks/")[1], options.body ? JSON.parse(options.body) : undefined]);
    return Response.json({ success: true, data: path.endsWith("/activity") ? [{ action: "CREATED" }] : { id: "one" } });
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  const run = (name, args) => store.dispatch(taskApi.endpoints[name].initiate(args));
  for (const [name, args] of [
    ["addChecklistItem", { title: "  " }], ["updateChecklistItem", { title: "x".repeat(201) }],
    ["updateChecklistItem", {}], ["updateChecklistItem", { isDone: 1 }],
    ["addTaskComment", { body: " " }], ["addTaskComment", { body: "a".repeat(2001) }],
    ["addTaskProof", { url: "javascript:alert(1)" }], ["addTaskProof", { url: "https://example.org", label: "x".repeat(161) }],
  ]) assert.equal((await run(name, args)).error.status, 400);
  assert.equal(calls.length, 0);
  await run("task", "one");
  await run("task", "two");
  assert.deepEqual(await run("taskActivity", "one").unwrap(), [{ action: "CREATED" }]);
  await run("taskActivity", "one");
  assert.equal(calls.length, 3);
  for (const [name, method, suffix, body] of [
    ["addChecklistItem", "POST", "checklist", { title: "Plan" }],
    ["updateChecklistItem", "PATCH", "checklist/item", { title: "Review" }],
    ["updateChecklistItem", "PATCH", "checklist/item", { isDone: false }],
    ["addTaskComment", "POST", "comments", { body: "Approved" }],
    ["addTaskProof", "POST", "proofs", { label: "Notes", url: "https://example.org" }],
    ["deleteTaskProof", "DELETE", "proofs/proof", undefined],
  ]) {
    calls.length = 0;
    await run(name, { id: "one", itemId: "item", proofId: "proof", createdBy: "ignored", ...body }).unwrap();
    await Promise.all(store.dispatch(taskApi.util.getRunningQueriesThunk()));
    assert.deepEqual(calls.shift(), [method, "one/" + suffix, body]);
    assert.deepEqual(calls.map(row => row[1]).sort(), ["one", "one/activity"]);
  }
});

test("checklist renders the saved title immediately after PATCH without a detail reload", async t => {
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "checklist-render",
      enforce: "pre",
      resolveId(id) { if (id.endsWith("/taskApi")) return "virtual:checklist"; },
      load(id) {
        if (id === "virtual:checklist") return `
          export const useAddChecklistItemMutation = () => [], useUpdateChecklistItemMutation = () => [],
            useTaskActivityQuery = () => ({});
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { default: Checklist } = await server.ssrLoadModule("/src/components/tasks/TaskChecklist.jsx");
  const id = "task-one";
  const itemId = "item-one";
  const original = { id: itemId, title: "Old title", isDone: true };
  let reads = 0;
  let item = original;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "session", company: { id: "company" } }, accessToken: "test" } });
    if (url.endsWith("/logout")) return Response.json({ success: true });
    if (options.method === "GET") reads++;
    else {
      assert.equal(options.method, "PATCH");
      item = { ...item, ...JSON.parse(options.body) };
    }
    return Response.json({ success: true, data: { id, checklistItems: [options.method === "GET" ? original : item] } });
  });
  await login({});
  t.after(async () => { await logout(); store.dispatch(taskApi.util.resetApiState()); });
  await store.dispatch(taskApi.endpoints.task.initiate(id)).unwrap();
  const render = () => renderToStaticMarkup(createElement(Checklist, {
    task: taskApi.endpoints.task.select(id)(store.getState()).data, access: { checklist: true },
  }));
  const patch = changes => store.dispatch(taskApi.endpoints.updateChecklistItem.initiate({ id, itemId, ...changes })).unwrap();
  assert.match(render(), /Old title/);
  await patch({ title: "New title" });
  assert.match(render(), /1 of 1 completed.*New title/s);
  assert.doesNotMatch(render(), /Old title/);
  await patch({ isDone: false });
  assert.match(render(), /0 of 1 completed.*New title/s);
  await patch({ isDone: true });
  assert.match(render(), /1 of 1 completed.*New title/s);
  assert.equal(reads, 1);
});

test("proof links reject unsafe schemes, credentials and oversize URLs", () => {
  for (const url of ["javascript:x", "data:text/plain,x", "ftp://example.org", "//example.org", "https://user@example.org", "http://", "https://example.org/" + "a".repeat(1000)]) {
    assert.equal(safeProof(url), false);
  }
  assert.ok(safeProof("http://example.org"));
});

test("visible task permissions distinguish ownership, project management and assignment", () => {
  const task = { status: "TODO", project: { id: "p" }, assignees: [{ employee: { id: "e" }, status: "DONE" }] };
  const access = (role, id, extra, project) => collaborationAccess({ role, user: { id: "u" }, employee: { id } }, { ...task, ...extra }, project);
  assert.equal(access("platform_admin", "e").visible, false);
  for (const role of ["super_admin", "hr", "manager", "team_lead", "employee"]) {
    const wide = ["super_admin", "hr"].includes(role);
    assert.equal(access(role).checklist, wide);
    assert.ok(access(role).comment);
    assert.ok(access(role, "e").proof);
    assert.ok(access(role, null, { createdBy: { id: "u" } }).checklist);
    assert.equal(access(role).proof, false);
    assert.equal(access(role, "e").remove({}), wide);
    assert.ok(access(role).remove({ createdBy: { id: "u" } }));
    const closed = access(role, "e", { status: "CANCELLED" });
    assert.ok(closed.visible && !closed.comment && !closed.proof && !closed.checklist && !closed.remove({ createdBy: { id: "u" } }));
  }
  const manager = access("manager", "m", {}, { id: "p", manager: { id: "m" } });
  assert.ok(manager.remove({}) && !manager.checklist);
});
