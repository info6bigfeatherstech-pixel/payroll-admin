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
          let result, role, employee;
          export const setup = (data, actor, linked) => { employee = linked; result = data; role = actor; };
          export const useWorkspace = () => ({role, employee, user:{id:"session"}});
          export const useSearch = value => value;
          export const useProjectQuery = () => ({});
          export const useTaskQuery = () => result;
          export const useTaskActivityQuery = useTaskQuery;
          export const useAddChecklistItemMutation = () => [], useUpdateChecklistItemMutation = () => [],
            useAddTaskCommentMutation = () => [], useAddTaskProofMutation = () => [], useDeleteTaskProofMutation = () => [];
          export const useUpdateTaskMutation = () => [null, {}], useCancelTaskMutation = useUpdateTaskMutation;
          export const useUpdateTaskProgressMutation = useUpdateTaskMutation, useCreateTaskMutation = useUpdateTaskMutation, useAddTaskAssigneesMutation = useUpdateTaskMutation,
            useRemoveTaskAssigneeMutation = useUpdateTaskMutation;
          export const useLinkedEmployeeQuery = () => result;
          export const useGetDepartmentOptionsQuery = useProjectQuery, useProjectsQuery = useProjectQuery;
          export const useTaskAssigneesQuery = (_, options) => options.skip || (result.currentData && !Array.isArray(result.currentData)) ? {} : result;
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
  const stacked = render(Board, { tasks: [task, { ...task, id: "c", status: "CANCELLED" }] });
  const stacks = stacked.split("md:flex-col");
  assert.equal(stacks.length, 3);
  assert.match(stacks[1], /aria-label="To Do".*aria-label="Blocked"/s);
  assert.match(stacks[2], /aria-label="In Progress".*aria-label="Cancelled"/s);
  assert.match(render(Page, {scope:"detail"}), /Review.*Cancel task.*Edit task/s);
  assert.match(render(Page, {scope:"detail"}), /Overview.*Checklist.*Comments.*Proofs.*Activity.*Employee progress/s);
  const panel = async name => (await server.ssrLoadModule("/src/components/tasks/Task" + name + ".jsx")).default;
  const Activity = await panel("Activity");
  setup({ currentData: [
    { id: "1", action: "CREATED", actor: { fullName: "Creator" }, createdAt: "2026-01-01T10:00:00Z" },
    { id: "2", action: "PROGRESS_UPDATED", detail: "IN_PROGRESS 40%" },
  ] }, "employee");
  assert.match(render(Activity, { task }), /created.*Creator.*2026-01-01.*progress updated.*40%/s);
  const data = { ...task, checklistItems: [{ id: "a", title: "Review", isDone: true }, { id: "b", title: "Ship" }],
    comments: [{ id: "c", body: "Ready", createdBy: { fullName: "Author" } }],
    proofs: [{ id: "p", url: "javascript:x" }, { id: "q", url: "https://example.org" }] };
  for (const [name, content, control] of [["Checklist", /1 of 2 completed · 50%/, /Add item/],
    ["Comments", /Author.*Ready/s, /Post comment/], ["Proofs", /noopener noreferrer/, /Delete proof/]]) {
    const Component = await panel(name);
    const show = enabled => render(Component, { task: data, access: {
      checklist: enabled, proof: enabled, comment: enabled, remove: () => enabled,
    } });
    assert.match(show(true), content);
    assert.match(show(true), control);
    assert.doesNotMatch(show(false), control);
    assert.doesNotMatch(show(true), /javascript:/);
  }
  setup({currentData: task}, "employee");
  assert.doesNotMatch(render(Page, {scope:"detail"}), /Edit task|Cancel task/);
  setup({isLoading:true}, "employee");
  assert.match(render(Mine), /Loading tasks/);
  setup({error:{status:404,message:"Missing"}}, "employee");
  assert.match(render(Mine), /Missing.*Retry/s);
  assert.match(render(Page, {scope:"detail"}), /Task not found/);
  const employee = { id: "e", isActive: true, fullName: "Test assignee", employeeCode: "E01" };
  const shared = {...task, progressPercent: 55, assignees: [
    {id:"a", employee, status:"IN_PROGRESS", progressPercent:10},
    {id:"b", employee:{id:"other",fullName:"Second"}, status:"DONE", progressPercent:100}
  ]};
  setup({currentData:shared}, "employee", employee);
  const board = render(Board,{tasks:[{...shared,dueDate:"2027-01-02",project:{name:"Launch"}}]});
  assert.match(board, /<section aria-label="Blocked"[^>]*border-rose-300[^>]*>[^]*?<button[^>]*>[^]*?Review[^]*?>Blocked<\/span>[^]*?<\/button>/);
  assert.match(board, /<h3[^>]*bg-rose-100[^>]*>.*Blocked/s);
  assert.match(board, /order-first h-1 flex-1/);
  assert.match(board, /2 Jan 2027/);
  assert.match(board, /2 assignees/);
  assert.doesNotMatch(board, /aria-label="Cancelled"/);
  assert.match(board, /Launch.*Review.*Overall progress.*55%/s);
  assert.equal(board.match(/role="progressbar"/g)?.length, 1);
  assert.match(board, /aria-valuenow="55"/);
  assert.doesNotMatch(board, /Test assignee|Second|10%|100%/);
  assert.match(render(Page,{scope:"detail"}), /Employee progress/);
  const table = render(Mine);
  assert.equal(table.match(/role="progressbar"/g)?.length, 1);
  assert.match(table, /Overall progress.*55%/s);
  assert.doesNotMatch(table, /Test assignee|Second|10%|100%/);
  assert.match(render(Page,{scope:"detail"}), /Test assignee.*In Progress.*10%.*Second.*Done.*100%/s);
  const { default: Table } = await server.ssrLoadModule("/src/components/tasks/TaskTable.jsx");
  const opened = [];
  const tree = Table({tasks:[shared], onViewDetails: task => opened.push(task.id)});
  const body = tree.props.children.props.children.find(child => child.type === "tbody");
  const row = body.props.children[0];
  row.props.onClick();
  assert.deepEqual(opened, [shared.id]);
  assert.match(render(Mine), /Matching tasks across all pages.*>23</s);
  for (const role of ["employee","manager","team_lead","hr","super_admin","platform_admin"]) {
    setup({currentData:shared}, role, employee);
    assert.equal(render(Page,{scope:"detail"}).includes("Save progress"), role !== "platform_admin");
    setup({currentData:shared}, role, {...employee,id:"unassigned"});
    assert.doesNotMatch(render(Page,{scope:"detail"}), /Save progress/);
    setup({currentData:{...shared,status:"CANCELLED"}}, role, employee);
    assert.doesNotMatch(render(Page,{scope:"detail"}), /Save progress/);
  }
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
