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
        if (id.endsWith("/CreateCompanyDialog.jsx") || id.endsWith("/EditCompanyDialog.jsx") || id.endsWith("/CompanyStatusDialog.jsx")) {
          return source.replace('from "react"', 'from "virtual:controls"')
            .replace('from "../services/platformApi"', 'from "virtual:controls"');
        }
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
          export const field = "";
          export const FormSection = ({title, children}) => [title, children];
          export const FormActions = ({children, onConfirm, onClose}) => {
            hooks.confirm = onConfirm;
            hooks.cancel = onClose;
            return children;
          };
          export default function Dialog({ children, onClose }) {
            hooks.close = onClose;
            if (children.type === "form") {
              hooks.submit = children.props.onSubmit;
              hooks.visit(children);
            }
            else hooks.visit(children);
            return children;
          }
        `;
        if (id === "virtual:controls") return `
          export { companySortFields, validCompanyId } from "/src/services/platformApi.js";
          export const hooks = {};
          export const useRef = () => hooks.pending;
          export const useCreatePlatformCompanyMutation = () => [hooks.create, { isLoading: hooks.busy }];
          export const useUpdatePlatformCompanyMutation = () => [hooks.update, { isLoading: hooks.busy }];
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
  function render(directory = true, canCreate = false, canEdit = false) {
    index = 0;
    args = undefined;
    const tree = Companies({ directory, canCreate, canEdit });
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
  await t.test("edit requires permission, preloads details and retries only changed fields", async () => {
    const directory = () => render(true, false, true);
    const parentState = state.length;
    assert.equal(render().controls.Edit, undefined);
    assert.equal(render(false, false, true).controls.Edit, undefined);
    directory().controls.Edit.onClick();
    hooks.pending = { current: false };
    const deferred = Promise.withResolvers();
    hooks.update = t.mock.fn(() => ({ unwrap: () => deferred.promise }));
    const form = directory().controls;
    assert.equal(form["Company Name"].value, "Verified name");
    assert.equal(form["Company Code"].value, "CO_01");
    assert.equal(form["Company Code"].readOnly, true);
    assert.equal(form.Timezone.value, "UTC");
    const event = { preventDefault() {} };
    const type = (key, value) => {
      directory().controls[key].onChange({ target: { value } });
      directory();
    };
    type("Company Name", " Verified   name ");
    await hooks.submit(event);
    type("Company Name", "X");
    type("Timezone", "Invalid/City");
    await hooks.submit(event);
    assert.match(directory().html, /Enter a company name.*valid IANA timezone/);
    assert.equal(hooks.update.mock.callCount(), 0);
    type("Timezone", "UTC");
    type("Company Name", " Updated   Name ");
    const saving = hooks.submit(event);
    await hooks.submit(event);
    assert.equal(hooks.update.mock.callCount(), 1);
    assert.deepEqual(hooks.update.mock.calls[0].arguments[0], { id: record.id, name: "Updated Name" });
    deferred.reject({ status: 500 });
    await saving;
    assert.match(directory().html, /Server error/);
    hooks.update = () => ({ unwrap: async () => ({ ...record, name: "Updated Name" }) });
    directory();
    await hooks.submit(event);
    assert.match(directory().html, /Updated Name was updated successfully/);
    assert.equal(args.search, "Test Co");
    state.length = parentState;
  });
  assert.equal(args.search, "Test Co");
  assert.equal(args.page, 1);
  await t.test("status confirmation supports cancel, retry and filtered last-page removal", async () => {
    const directory = () => render(true, false, true);
    const parentState = state.length;
    const original = response;
    hooks.pending = { current: false };
    const deferred = Promise.withResolvers();
    hooks.update = t.mock.fn(() => ({ unwrap: () => deferred.promise }));
    assert.equal(render().controls.Deactivate, undefined);
    assert.equal(render(false, false, true).controls.Deactivate, undefined);
    change("Status", "true");
    response = { currentData: { companies: [record], total: 21, totalPages: 2 } };
    directory().controls.Next.onClick();
    directory().controls.Deactivate.onClick();
    const dialog = directory().html;
    assert.match(dialog, /Deactivate Test Co\?/);
    assert.match(dialog, /Current status <strong>Active/);
    assert.match(dialog, /cannot sign in.*sessions will fail validation.*will not be deleted/);
    hooks.cancel();
    assert.doesNotMatch(directory().html, /Confirm deactivation/);
    assert.equal(hooks.update.mock.callCount(), 0);
    directory().controls.Deactivate.onClick();
    directory();
    const saving = hooks.confirm();
    await hooks.confirm();
    assert.equal(hooks.update.mock.callCount(), 1);
    assert.deepEqual(hooks.update.mock.calls[0].arguments[0], { id: record.id, statusChange: false });
    hooks.busy = true;
    assert.match(directory().html, /Updating/);
    hooks.busy = false;
    deferred.reject({ status: "FETCH_ERROR" });
    await saving;
    hooks.update = () => ({ unwrap: async () => ({ ...record, isActive: false }) });
    assert.match(directory().html, /Check your connection/);
    assert.equal(args.page, 2);
    await hooks.confirm();
    assert.match(directory().html, /deactivated successfully/);
    assert.equal(args.page, 1);
    assert.equal(args.isActive, true);
    assert.equal(args.search, "Test Co");
    change("Status", "false");
    response = { currentData: { companies: [{ ...record, isActive: false }], total: 1, totalPages: 1 } };
    assert.equal(render().controls.Activate, undefined);
    hooks.update = t.mock.fn(() => ({ unwrap: async () => record }));
    directory().controls.Activate.onClick();
    assert.match(directory().html, /Activate Test Co\?.*Inactive.*normal authentication and account permissions/);
    await hooks.confirm();
    assert.deepEqual(hooks.update.mock.calls[0].arguments[0], { id: record.id, statusChange: true });
    assert.match(directory().html, /was activated successfully/);
    state.length = parentState;
    response = original;
    change("Status", "");
  });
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
  response = { ...unfiltered, isFetching: true };
  assert.equal(render(true, false, true).controls.Deactivate, undefined);
  response = unfiltered;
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
  response = { currentData: { companies: [], total: 20, totalPages: 2 } };
  render();
  render();
  assert.equal(args.page, 2, "a refreshed smaller result set clamps the current page");
  assert.equal(args.sortBy, "name");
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

  await t.test("creation is permission gated and submits only once while pending", async () => {
    assert.equal(render().controls["Create Company"], undefined);
    assert.equal(render(false, true).controls["Create Company"], undefined);
    const directory = () => render(true, true);
    directory().controls["Create Company"].onClick();
    hooks.pending = { current: false };
    const deferred = Promise.withResolvers();
    hooks.create = t.mock.fn(() => ({ unwrap: () => deferred.promise }));
    const form = directory().html;
    assert.match(form, /Company Information.*Initial Company Admin/);
    assert.match(form, /Temporary Password.*Confirm Password/);
    const values = { name: "  Test   Co ", code: " co_01 ", timezone: "Asia/Kolkata",
      firstName: " A ", lastName: " B ", email: " A@EXAMPLE.COM ", password: "Example1", confirm: "Example1" };
    t.mock.method(globalThis, "FormData", function(data) { return Object.entries(data); });
    const event = { preventDefault() {}, currentTarget: values };
    const submitting = hooks.submit(event);
    await hooks.submit(event);
    assert.equal(hooks.create.mock.callCount(), 1);
    assert.deepEqual(hooks.create.mock.calls[0].arguments[0](), {
      name: "Test Co", code: "CO_01", timezone: "Asia/Kolkata",
      admin: { firstName: "A", lastName: "B", email: "a@example.com", password: "Example1" },
    });
    hooks.busy = true;
    assert.match(directory().html, /Creating…/);
    deferred.resolve({ name: "Test Co" });
    await submitting;
    assert.match(directory().html, /Test Co and its initial Company Admin account were created successfully/);
    assert.doesNotMatch(directory().html, /Temporary Password|Example1/);
  });

  const { companyInput, creationErrors } = await import("../utils/companyCreation.js");
  await t.test("creation validates fields and omits empty timezone", () => {
    const values = { name: "Co", code: "AB", timezone: "", firstName: "A", lastName: "B",
      email: "a@example.com", password: "Example1", confirm: "Example1" };
    assert.deepEqual(companyInput(values).errors, {});
    assert.equal("timezone" in companyInput(values).payload, false);
    for (const [key, invalid] of Object.entries({
      name: [" ", "A", "x".repeat(121)], code: ["", "A", "2A", "A-B", "A".repeat(51)],
      timezone: ["Unknown/City"], firstName: ["", "a".repeat(81)], lastName: [" ", "b".repeat(81)],
      email: ["", "bad"], password: ["", "Short1", "abcdefgh1", "ABCDEFGH1", "NoNumber", "Ab1".repeat(25)],
      confirm: ["", "Example2"],
    })) {
      for (const value of invalid) assert.ok(companyInput({ ...values, [key]: value }).errors[key], key);
    }
  });
  await t.test("creation maps conflicts, nested validation, session and service errors", () => {
    assert.ok(creationErrors({ status: 409, message: "Company code 'AB' already exists" }).code);
    assert.ok(creationErrors({ status: 409, details: { target: ["email"] } }).email);
    assert.deepEqual(creationErrors({ status: 422, details: {
      fieldErrors: { "admin.email": ["Invalid email"], timezone: ["Invalid zone"] },
    } }), { email: "Invalid email", timezone: "Invalid zone" });
    for (const status of [401, 403, 500, "FETCH_ERROR"]) assert.ok(creationErrors({ status }).form);
  });
});
