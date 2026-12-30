import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Exercise directory handlers and the search timer without a browser.
test("directory debounces search, resets paging, clears filters and retries errors", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "directory-test",
      enforce: "pre",
      transform(source, id) {
        if (id.endsWith("/PlatformDashboard.jsx")) {
          return source.replace('from "react"', 'from "virtual:controls"')
            .replace('from "../services/platformApi"', 'from "virtual:controls"') + "\nexport { Companies };";
        }
      },
      resolveId(id) {
        if (id === "virtual:controls") return id;
        if (id.endsWith("/DirectoryDialog")) return "virtual:dialog";
      },
      load(id) {
        if (id === "virtual:dialog") return `
          import { hooks } from "virtual:controls";
          export default function Dialog({ children, onClose }) {
            hooks.close = onClose;
            hooks.visit(children);
            return children;
          }
        `;
        if (id === "virtual:controls") return `
          export { companySortFields, validCompanyId } from "/src/services/platformApi.js";
          export const hooks = {};
          export const usePlatformCompanyQuery = (id, options) => hooks.details(id, options);
          export const useState = value => hooks.state(value);
          export const useEffect = (effect, deps) => hooks.effect(effect, deps);
          export const usePlatformCompaniesQuery = (args, options) => hooks.query(args, options);
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { Companies } = await server.ssrLoadModule("/src/pages/PlatformDashboard.jsx");
  const { hooks } = await server.ssrLoadModule("virtual:controls");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const state = [];
  let index, lastDeps, cleanup, args;
  hooks.state = initial => {
    const i = index++;
    if (i === state.length) state.push(initial);
    return [state[i], value => { state[i] = typeof value === "function" ? value(state[i]) : value; }];
  };
  hooks.effect = (effect, deps) => {
    if (deps.every((value, i) => value === lastDeps?.[i])) return;
    cleanup?.();
    lastDeps = deps;
    cleanup = effect();
  };
  let response = { currentData: { companies: [], total: 41, totalPages: 3 } };
  hooks.query = (params, options) => {
    if (options.skip) return {};
    args = params;
    return response;
  };
  function render(directory = true) {
    index = 0;
    args = undefined;
    const tree = Companies({ directory });
    const controls = {};
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      const children = node.props.children;
      if (node.type === "label") controls[children[0]] = children[1].props;
      if (node.type === "button") controls[children] = node.props;
      visit(children);
    }
    hooks.visit = visit;
    visit(tree);
    return { controls, html: renderToStaticMarkup(tree) };
  }
  function change(label, value) {
    render().controls[label].onChange({ target: { value } });
    return render();
  }
  assert.equal(render().controls.Previous.disabled, true);
  render().controls.Next.onClick();
  assert.match(render().html, /Page 2 of 3/);
  const original = args;
  change("Search companies", "Te");
  t.mock.timers.tick(200);
  change("Search companies", " Test Co ");
  t.mock.timers.tick(349);
  assert.match(render().html, /Searching companies/);
  assert.equal(args, original, "no new query before the debounce finishes");
  t.mock.timers.tick(1);
  const single = { currentData: { companies: [{ id: "1", name: "Test Co", code: "CO_01",
    createdAt: "2026-01-15", timezone: "UTC", isActive: true }], total: 1, totalPages: 1 } };
  response = single;
  assert.match(render().html, /1 match<\/strong> for “Test Co”/);
  assert.equal(render(false).controls.Details, undefined);
  assert.equal(render().controls.Details["aria-label"], "Details for Test Co");
  hooks.details = (_, { skip }) => { assert.equal(skip, true); return {}; };
  render().controls.Details.onClick();
  assert.match(render().html, /Invalid or missing company ID/);
  hooks.close();
  const record = single.currentData.companies[0];
  record.id = "11111111-1111-4111-8111-111111111111";
  let detail = { isFetching: true };
  hooks.details = (id, { skip }) => {
    assert.equal(id, record.id);
    assert.equal(skip, false);
    return detail;
  };
  render().controls.Details.onClick();
  assert.match(render().html, /Loading company details/);
  detail = { error: { status: 404 }, refetch: t.mock.fn() };
  const failed = render();
  assert.match(failed.html, /Company not found.*Retry/);
  failed.controls.Retry.onClick();
  assert.equal(detail.refetch.mock.callCount(), 1);
  detail = { currentData: { ...record, name: "Verified name", updatedAt: "2026-02-20" } };
  const details = render().html;
  for (const value of ["Verified name", "CO_01", "UTC", "Active", "2026-01-15", "2026-02-20"]) {
    assert.ok(details.includes(value));
  }
  hooks.close();
  assert.doesNotMatch(render().html, /Verified name/);
  assert.equal(args.search, "Test Co");
  assert.equal(args.page, 1);
  change("Search companies", "CO_01");
  t.mock.timers.tick(350);
  assert.match(render().html, /1 match<\/strong> for “CO_01”/);
  assert.equal(args.search, "CO_01");
  const applied = args;
  change("Search companies", "CO_0");
  t.mock.timers.tick(80);
  change("Search companies", "CO_01");
  t.mock.timers.tick(350);
  render();
  assert.equal(args, applied, "returning to the applied term keeps the same subscription");
  change("Search companies", "missing");
  t.mock.timers.tick(350);
  response = { ...single, isFetching: true };
  assert.doesNotMatch(render().html, /CO_01/);
  response = { currentData: { companies: [], total: 0, totalPages: 0 } };
  assert.match(render().html, /0 matches<\/strong> for “missing”/);
  assert.match(render().html, /No companies match/);
  response = single;
  assert.match(change("Search companies", "").html, /All companies/);
  assert.equal(args.search, undefined);
  const unfiltered = { currentData: { companies: [{ id: "1", name: "Team Centro", code: "TEAMCENTRO",
    createdAt: "2026-01-15", timezone: "Asia/Kolkata", isActive: true }], total: 1, totalPages: 1 } };
  response = unfiltered;
  assert.match(render().html, /Team Centro/);
  assert.doesNotMatch(change("Search companies", "vbdggh").html, /Team Centro/);
  t.mock.timers.tick(350);
  response = { data: unfiltered.currentData, isFetching: true };
  assert.doesNotMatch(render().html, /Team Centro/);
  assert.equal(args.search, "vbdggh");
  response = { currentData: { companies: [], total: 0, totalPages: 0 } };
  const empty = render().html;
  assert.match(empty, /0 matches<\/strong> for “vbdggh”/);
  assert.doesNotMatch(empty, /Team Centro|TEAMCENTRO|1 match/);
  response = unfiltered;
  assert.match(change("Search companies", "").html, /Team Centro/);
  assert.equal(args.search, undefined);
  response = { currentData: { companies: [], total: 41, totalPages: 3 } };
  for (const [label, value, key, expected] of [
    ["Status", "true", "isActive", true], ["Status", "false", "isActive", false],
    ["Status", "", "isActive", undefined], ["Sort by", "name", "sortBy", "name"],
    ["Order", "asc", "sortOrder", "asc"], ["Per page", "10", "pageSize", 10],
  ]) {
    render().controls.Next.onClick();
    change(label, value);
    assert.equal(args.page, 1);
    assert.equal(args[key], expected);
  }
  render().controls.Next.onClick();
  render().controls.Next.onClick();
  assert.equal(render().controls.Next.disabled, true);
  response = { currentData: { companies: [], total: 0, totalPages: 0 } };
  assert.match(change("Status", "false").html, /No companies match/);
  render().controls["Clear filters"].onClick();
  assert.match(render().html, /No companies registered yet/);
  assert.equal(args.isActive, undefined);
  response = {};
  assert.match(render().html, /Loading companies/);
  response = { isError: true, refetch: t.mock.fn() };
  render().controls.Retry.onClick();
  assert.equal(response.refetch.mock.callCount(), 1);
});
