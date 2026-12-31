import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { store } from "../app/store.js";
import { projectApi, projectListPath } from "./projectApi.js";
import { login, logout } from "./team.js";
import { ROLES } from "../auth/permissions.js";
import { canManageProject, eligibleManager, projectBody, projectError } from "../components/projects/projectRules.js";

test("project listing encodes name and inactive status with server pagination", () => {
  assert.equal(projectListPath(), "/tasks/projects?page=1&pageSize=20");
  assert.equal(projectListPath({ search: " a & b ", status: "false", page: 3 }),
    "/tasks/projects?page=3&pageSize=20&search=a+%26+b&isActive=false");
});

test("five project operations use authenticated transport and surface conflicts", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url).pathname;
    if (path.endsWith("/login")) return Response.json({ success: true, data: {
      user: { id: "session", company: { id: "company" } }, accessToken: "test" } });
    if (path.endsWith("/logout")) return Response.json({ success: true });
    calls.push([options.method, path, !!options.headers.Authorization, options.body]);
    throw Object.assign(new Error("Conflict"), { status: 409 });
  });
  await login({});
  t.after(async () => {
    await logout();
    store.dispatch(projectApi.util.resetApiState());
  });
  const body = { description: null };
  for (const [name, arg] of [["projects", {}], ["project", "id"], ["createProject", body],
    ["updateProject", { id: "id", body }], ["deactivateProject", { id: "id" }]]) {
    const result = await store.dispatch(projectApi.endpoints[name].initiate(arg));
    assert.deepEqual(result.error, { status: 409, message: "Conflict" });
  }
  const path = "/api/v1/tasks/projects";
  assert.deepEqual(calls, [
    ["GET", path, true, undefined], ["GET", path + "/id", true, undefined],
    ["POST", path, true, JSON.stringify(body)], ["PATCH", path + "/id", true, JSON.stringify(body)],
    ["DELETE", path + "/id", true, undefined],
  ]);
});

test("create validates name and manager, manager self-assignment omits manager ID", () => {
  const values = { name: " A   B ", description: " ", managerEmployeeId: "" };
  assert.throws(() => projectBody(values, null, true), /manager/);
  assert.throws(() => projectBody({ ...values, name: " a " }, null, false), /name/);
  assert.deepEqual(projectBody(values, null, false), { name: "A B", description: null });
  assert.equal(projectBody({ ...values, managerEmployeeId: "m" }, null, true).managerEmployeeId, "m");
});

test("edit omits unchanged manager, permits reactivation and never sends inactive status", () => {
  const values = { name: "AB", description: "", managerEmployeeId: "m", reactivate: "on" };
  const project = { manager: { id: "m" }, isActive: false };
  assert.deepEqual(projectBody(values, project, true), { name: "AB", description: null, isActive: true });
  assert.equal(projectBody(values, { ...project, isActive: true }, false).isActive, undefined);
  assert.equal(projectBody({ ...values, managerEmployeeId: "new" }, project, true).managerEmployeeId, "new");
});

test("project actions require company management or manager ownership", () => {
  const employee = { id: "m", isActive: true, user: { isActive: true, role: { code: "MANAGER" } } };
  assert.equal(eligibleManager(employee), true);
  assert.equal(eligibleManager({ ...employee, isActive: false }), false);
  for (const role of Object.values(ROLES)) {
    assert.equal(canManageProject(role, employee, { manager: employee }),
      [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER].includes(role));
  }
  assert.equal(canManageProject(ROLES.MANAGER, employee, { manager: null }), false);
  assert.equal(canManageProject(ROLES.MANAGER, null), false);
});

test("deactivation opens a confirmation dialog before the mutation", () => {
  const source = file => readFileSync(new URL("../components/projects/" + file + ".jsx", import.meta.url), "utf8");
  assert.match(source("ProjectTable"), /project.isActive && <button [^>]*onClick=\{\(\) => open\(\{ project, deactivate: true/);
  assert.match(source("ProjectFormDialog"), /if \(deactivate\) \{\s+await disable/);
  assert.match(source("ProjectFormDialog"), /<form onSubmit=\{submit\}>[\s\S]+danger=\{deactivate\}/);
});

test("project errors include backend field issues or the authorization message", () => {
  assert.equal(projectError({ details: { fieldErrors: { name: ["Invalid name"] } } }), "Invalid name");
  assert.equal(projectError({ message: "Forbidden" }), "Forbidden");
});
