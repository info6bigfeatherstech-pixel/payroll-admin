import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { projectPage, resetProjectPage } from "./projectRules.js";
import { projectListPath } from "../../services/projectApi.js";

test("search, status, clear and size changes restart server paging", () => {
  const current = { page: 4, pageSize: 10, search: "abc", status: "true" };
  for (const change of [{ search: "xyz" }, { status: "false" }, { search: "", status: "" }, { pageSize: 100 }]) {
    const next = resetProjectPage({ ...current, ...change });
    assert.deepEqual(next, { ...current, ...change, page: 1 });
  }
  assert.equal(projectListPath({ ...current, pageSize: 100 }),
    "/tasks/projects?page=4&pageSize=100&search=abc&isActive=true");
});

test("a shrinking filtered list returns to the last available page", () => {
  assert.equal(projectPage(4, 3), 3);
  assert.equal(projectPage(4, 0), 1);
  assert.equal(projectPage(2, 3), 2);
});

test("pagination renders for empty and single pages, enforces boundaries and navigates", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../../", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  const { default: Filters } = await server.ssrLoadModule("/src/components/projects/ProjectFilters.jsx");
  const toolbar = renderToStaticMarkup(Filters({ filters: { search: "", status: "" } }));
  assert.match(toolbar, /Search projects/);
  assert.match(toolbar, /Filter by project status/);
  assert.doesNotMatch(toolbar, /Project view|Board/);
  const { default: Pagination } = await server.ssrLoadModule("/src/components/projects/ProjectPagination.jsx");
  const changes = [];
  function render(page, total, busy = false) {
    return Pagination({ page, pageSize: 5, busy, meta: { total, totalPages: Math.ceil(total / 5) },
      onPage: value => changes.push(value), onSize: value => changes.push(value) });
  }
  for (const [page, total, busy, prevDisabled, nextDisabled] of [
    [1, 0, false, true, true], [1, 4, false, true, true], [1, 11, false, true, false],
    [2, 11, false, false, false], [3, 11, false, false, true], [2, 11, true, true, true],
  ]) {
    const html = renderToStaticMarkup(render(page, total, busy));
    assert.match(html, /Rows per page/);
    assert.match(html, /Previous.*Next/);
    assert.equal(/<button[^>]* disabled=[^>]*>Previous/.test(html), prevDisabled);
    assert.equal(/<button[^>]* disabled=[^>]*>Next/.test(html), nextDisabled);
    if (busy) assert.match(html, /Loading page 2/);
    else assert.ok(html.includes("Page " + (total ? page : 0) + " of " + Math.ceil(total / 5)));
  }
  const [label, , actions] = render(2, 11).props.children;
  const [previous, next] = actions.props.children;
  previous.props.onClick();
  next.props.onClick();
  label.props.children[1].props.onChange({ target: { value: "50" } });
  assert.deepEqual(changes, [1, 3, 50]);
});
