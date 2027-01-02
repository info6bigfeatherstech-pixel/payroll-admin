import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

test("edit forms initialize from the selected record before effects run", async t => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  async function render(path, props) {
    const { default: Component } = await server.ssrLoadModule("/src/components/" + path + ".jsx");
    return renderToStaticMarkup(createElement(Component, props));
  }

  const employee = { name: "Sample", department: "QA", status: "Active" };
  const form = await render("employees/EmployeeForm", { employee, departments: ["QA"] });
  assert.match(form, /name="name"[^>]*value="Sample"/);
  assert.match(form, /<option value="QA" selected=""/);

  const attendance = await render("attendance/ManualAttendanceModal", {
    employee: { ...employee, status: "Present", checkIn: "09:15", checkOut: "--" },
  });
  assert.match(attendance, /value="09:15"/);
  assert.doesNotMatch(attendance, /value="--"/);

  for (const [status, expected] of [["In Progress", 35], ["Completed", 100]]) {
    const details = await render("tasks/TaskDetails", { task: { status, progress: 35 } });
    assert.match(details, new RegExp('type="range"[^>]*value="' + expected + '"'));
  }
});
