import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ROLES } from "../../auth/permissions.js";

test("holiday page states, actions, form, confirmation and impact (server rendering)", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../../", import.meta.url)),
    configFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false, hmr: false, watch: null },
    plugins: [{ name: "holiday-test-doubles", enforce: "pre",
      load(id) {
        if (id.endsWith("/WorkspaceContext.jsx")) return "export const state = {}; export const useWorkspace = () => state;";
        if (id.endsWith("/useMonthGuard.js")) return "export const useMonthGuard = () => ({ blocked: false });";
        if (id.endsWith("/holidayApi.js")) return `
          export const query = {}, useLazyGetHolidayByIdQuery = () => [], useGetHolidaysQuery = () => query, filterError = () => null,
            validDate = () => true, holidayError = () => null;`;
        if (id.endsWith("/DirectoryDialog.jsx")) return `
          export const field = "", action = "", FormActions = ({children}) => children;
          export default function Dialog({children}) { return children; }`;
      },
    }],
  });
  t.after(() => server.close());
  const { state } = await server.ssrLoadModule("/src/context/WorkspaceContext.jsx");
  const { query } = await server.ssrLoadModule("/src/services/holidayApi.js");
  const render = async (path, props) => renderToStaticMarkup(createElement((await server.ssrLoadModule(path)).default, props));
  const page = () => render("/src/pages/HolidayManagement.jsx");
  state.role = ROLES.HR;
  state.timezone = "Asia/Kolkata";
  t.mock.method(Date, "now", () => Date.parse("2028-02-27T12:00:00Z"));
  query.isFetching = true;
  assert.match(await page(), /Loading holidays/);
  Object.assign(query, { isFetching: false, isError: true, error: { message: "Offline" } });
  assert.match(await page(), /Offline.*Retry/);
  Object.assign(query, { isError: false, currentData: [] });
  assert.match(await page(), /No holidays for this period/);
  const initial = { id: "h", name: "Spring Day", date: "2028-02-29", description: "Annual event" };
  query.currentData = [initial];
  const calendar = await page();
  assert.match(calendar, /Next holiday.*Spring Day.*29 Feb 2028/);
  assert.match(calendar, /Total holidays.*After today/);
  assert.match(calendar, /Holiday year.*2028/);
  assert.match(calendar, /Showing 1.*of 1/);
  for (state.role of Object.values(ROLES)) {
    const html = await page();
    if (state.role === ROLES.PLATFORM_ADMIN) assert.match(html, /Access denied/);
    else {
      assert.match(html, /Spring Day.*Details/);
      for (const action of ["Add Holiday", ">Edit<", ">Delete<"]) {
        assert.equal(html.includes(action), [ROLES.SUPER_ADMIN, ROLES.HR].includes(state.role));
      }
    }
  }
  const form = "/src/components/holidays/HolidayForm.jsx";
  assert.match(await render(form, { initial }), /value="Spring Day".*value="2028-02-29".*Annual event/);
  assert.match(await render(form, { initial, deleting: true }), /Delete Spring Day on 2028-02-29.*Delete Holiday/);
  const summary = "/src/components/holidays/HolidayImpact.jsx";
  assert.equal(await render(summary, {}), "");
  const html = await render(summary, { impact: { attendanceDaysUpdated: 0, leaveRequestsCancelled: 2 } });
  assert.match(html, /Attendance days updated: 0.*Leave requests cancelled: 2/);
  assert.doesNotMatch(html, /adjusted/);
});
