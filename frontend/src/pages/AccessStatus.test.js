import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";
import { getUser, login, readStatus } from "../services/team.js";

const base = "http://localhost:4001/api/v1";
const session = accessToken => Response.json({ success: true, data: { user: { id: "u" }, accessToken } });
const ready = () => Response.json({ success: true, message: "Months module is ready",
  data: { module: "months", persistence: "ready" } });
const fail = (status, message) => Response.json({ success: false, message }, { status });

test("Month Closing uses authenticated GET and rejects forbidden or malformed responses", async t => {
  let response = ready();
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/auth/login")) return session("token");
    assert.equal(url, base + "/months/status");
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, "Bearer token");
    assert.equal(options.cache, "no-store");
    return response;
  });
  await login({});
  assert.equal(await readStatus("months"), "Persistence: ready");
  response = fail(403, "Forbidden");
  await assert.rejects(readStatus("months"), { status: 403, message: "Forbidden" });
  assert.equal(getUser().id, "u");
  response = Response.json({ success: true, data: {} });
  await assert.rejects(readStatus("months"), /Invalid Month Closing/);
});

test("401 refreshes credentials once and persistent rejection ends the session", async t => {
  const tokens = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.endsWith("/auth/login")) return session("old");
    if (url.endsWith("/auth/refresh")) return session("renewed");
    tokens.push(options.headers.Authorization);
    return fail(401, "Expired");
  });
  await login({});
  await assert.rejects(readStatus("months"), { status: 401, message: "Expired" });
  assert.deepEqual(tokens, ["Bearer old", "Bearer renewed"]);
  assert.equal(getUser(), null);
});

test("Access API status renders pending, failed and retried checks alongside existing diagnostics", async t => {
  // Keep hook values across server renders so the real button handler can run between renders.
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, ws: false, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "status-state", enforce: "pre",
      transform(source, id) {
        if (id.endsWith("/pages/Access.jsx")) return source.replace("import { useEffect, useState }", `
          const values = [];
          let index = 0;
          export function renderPanel() { index = 0; return ServiceStatus(); }
          function useState(initial) {
            const key = index++;
            return [values[key] ?? initial, value => { values[key] = value; }];
          }
          import { useEffect }`);
      },
    }],
  });
  t.after(() => server.close());
  const { renderPanel } = await server.ssrLoadModule("/src/pages/Access.jsx");
  const team = await server.ssrLoadModule("/src/services/team.js");
  const requests = [];
  let failed = true;
  t.mock.method(globalThis, "fetch", async url => {
    if (String(url).endsWith("/auth/login")) return session("admin");
    requests.push(new URL(url).pathname);
    if (String(url).endsWith("/holidays/status")) return failed ? fail(503, "Holidays unavailable")
      : Response.json({ success: true, data: { module: "holidays", persistence: "ready" } });
    if (String(url).endsWith("/months/status")) return failed ? fail(503, "Service unavailable") : ready();
    return Response.json({ success: true, message: "Existing check" });
  });
  const previous = globalThis.window;
  globalThis.window = { location: { origin: "http://localhost" } };
  t.after(() => { if (previous === undefined) delete globalThis.window; else globalThis.window = previous; });
  await team.login({});
  const click = () => renderPanel().props.children[0].props.onClick();
  const html = () => renderToStaticMarkup(renderPanel());
  assert.match(html(), /Check API status/);
  const pending = click();
  assert.match(html(), /disabled.*Month Closing.*GET \/months\/status.*Checking/s);
  assert.match(html(), /Holiday Management.*GET \/holidays\/status.*Checking/s);
  await pending;
  assert.match(html(), /Holiday Management.*role="alert".*Holidays unavailable/s);
  assert.match(html(), /Month Closing.*role="alert".*Service unavailable/s);
  assert.match(html(), /attendance.*Existing check/s);
  assert.deepEqual(requests, ["/health", "/ready", ...[
    "employees", "organization", "documents", "shifts", "devices", "punches", "attendance", "corrections",
    "leaves", "months", "holidays", "payroll", "tasks", "dashboard", "reports", "settings", "notifications", "audit", "realtime",
  ].map(name => "/api/v1/" + name + "/status")]);
  failed = false;
  await click();
  assert.match(html(), /Month Closing.*Persistence: ready/s);
  assert.match(html(), /Holiday Management.*Persistence: ready/s);
  assert.equal(requests.filter(path => path.endsWith("/holidays/status")).length, 2);
  assert.doesNotMatch(html(), /Service unavailable|disabled/);
  assert.equal(requests.filter(path => path.endsWith("/months/status")).length, 2);
});
