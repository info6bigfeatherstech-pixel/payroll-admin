import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { createServer } from "vite";

test("task screens render server rows, board, pagination, loading, errors and detail actions", async t => {
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "task-screens",
      enforce: "pre",
      resolveId(id) {
        if (/\/(taskApi|attendanceApi|departmentApi|projectApi|WorkspaceContext|workforce|DirectoryDialog)$/.test(id) || id === "virtual:tasks") return "virtual:tasks";
      },
      load(id) {
        if (id === "virtual:tasks") return `
          export default function Dialog({children}) { return children; }
          export const FormActions = Dialog, action = "", field = "";
          let result, role;
          export const setup = (data, actor) => { result = data; role = actor; };
          export const useWorkspace = () => ({role, user:{id:"session"}});
          export const useSearch = value => value;
          export const useProjectQuery = () => ({});
          export const useTaskQuery = () => result;
          export const useUpdateTaskMutation = () => [null, {}], useCancelTaskMutation = useUpdateTaskMutation;
          export const useCreateTaskMutation = useUpdateTaskMutation, useAddTaskAssigneesMutation = useUpdateTaskMutation,
            useRemoveTaskAssigneeMutation = useUpdateTaskMutation;
          export const useLinkedEmployeeQuery = () => result;
          export const useGetDepartmentOptionsQuery = useProjectQuery, useProjectsQuery = useProjectQuery;
          export const useTaskAssigneesQuery = (_, options) => options.skip ? {} : result;
          const list = title => result.currentData ? { currentData: {data:[{...result.currentData,title}],meta:{total:23,totalPages:2}} } : result;
          export const useTasksQuery = () => list("All row"), useTeamTasksQuery = () => list("Team row"), useMyTasksQuery = () => list("Own row");
        `;
      },
    }],
  });
  t.after(() => server.close());
  const { setup } = await server.ssrLoadModule("virtual:tasks");
  const { default: Page } = await server.ssrLoadModule("/src/pages/TaskAssignment.jsx");
  const { default: Mine } = await server.ssrLoadModule("/src/pages/EmployeeTasksPage.jsx");
  const { default: Board } = await server.ssrLoadModule("/src/components/tasks/TaskBoard.jsx");
  const { default: Create } = await server.ssrLoadModule("/src/components/tasks/TaskCreateModal.jsx");
  const { default: Manage } = await server.ssrLoadModule("/src/components/tasks/TaskAssignees.jsx");
  const render = (component, props) => renderToStaticMarkup(createElement(StaticRouter, { location: "/" }, createElement(component, props)));
  const task = { id: "id", title: "Review", status: "BLOCKED", priority: "URGENT", assignees: [] };
  setup({currentData: task}, "hr");
  assert.match(render(Page), /All row.*23 records.*Page 1 of 2/s);
  assert.match(render(Page, {scope:"team"}), /Team row/);
  assert.match(render(Mine), /Own row/);
  assert.match(render(Board, {tasks:[task]}), /Blocked.*Review/s);
  assert.match(render(Page, {scope:"detail"}), /Review.*Cancel task.*Edit task/s);
  setup({currentData: task}, "employee");
  assert.doesNotMatch(render(Page, {scope:"detail"}), /Edit task|Cancel task/);
  setup({isLoading:true}, "employee");
  assert.match(render(Mine), /Loading tasks/);
  setup({error:{status:404,message:"Missing"}}, "employee");
  assert.match(render(Mine), /Missing.*Retry/s);
  assert.match(render(Page, {scope:"detail"}), /Task not found/);
  const employee = { id: "e", isActive: true, fullName: "Test assignee", employeeCode: "E01" };
  setup({currentData: employee}, "employee");
  assert.match(render(Create), /Task title.*Assigned to you.*Test assignee/s);
  assert.doesNotMatch(render(Create), /Individual employees|Project team|Department/);
  setup({}, "hr");
  assert.match(render(Create), /Individual employees.*Project team.*Department/s);
  setup({}, "platform_admin");
  assert.equal(render(Create), "");
  const props = {task: {...task, assignees: [{employee}]}, canAdd: true};
  setup({isFetching:true}, "hr");
  assert.match(render(Manage, props), /Loading eligible employees/);
  setup({currentData:[employee]}, "hr");
  assert.match(render(Manage, props), /No eligible employees/);
  assert.doesNotMatch(render(Manage, props), /Remove Test assignee/);
  setup({error:{message:"Forbidden"}}, "hr");
  assert.match(render(Manage, props), /Forbidden.*Retry/s);
});