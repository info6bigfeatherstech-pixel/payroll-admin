import TaskCreateModal from "../components/tasks/TaskCreateModal";
import { action } from "../components/DirectoryDialog";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ClipboardList, LayoutGrid, List, LoaderCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import TaskBoard from "../components/tasks/TaskBoard";
import TaskTable from "../components/tasks/TaskTable";
import TaskStats from "../components/tasks/TaskStats";
import TaskViewModal from "../components/tasks/TaskViewModal";
import ProjectPagination from "../components/projects/ProjectPagination";
import { useWorkspace } from "../context/WorkspaceContext";
import { taskScopes, canViewTeamTasks, hasPermission, PERMISSIONS } from "../auth/permissions";
import { useTasksQuery, useTeamTasksQuery, useMyTasksQuery } from "../services/taskApi";
import { priorities, statuses } from "../services/taskFields";
import { useSearch } from "../services/workforce";

const scopes = {
  all: ["All Tasks", useTasksQuery],
  mine: ["My Tasks", useMyTasksQuery],
  team: ["Team Tasks", useTeamTasksQuery],
};
const control = "rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm";

export default function TaskAssignment({ scope = "all" }) {
  const { id } = useParams();
  const { role } = useWorkspace();
  const navigate = useNavigate();
  const staff = hasPermission(role, PERMISSIONS.TASKS_VIEW);
  if (scope === "detail") return <TaskViewModal key={id} id={id}
    onClose={message => navigate(staff ? "/tasks" : "/employee/tasks", { replace: true, state: { message } })} />;
  const [title, useQuery] = scopes[scope];
  return <TaskList key={scope} {...{ title, useQuery, staff, role, scope }} />;
}

function TaskList({ title, useQuery, staff, role, scope }) {
  const [filters, set] = useState({ search: "", status: "", priority: "", page: 1, pageSize: 20 });
  const [board, toggle] = useState(false);
  const [creating, create] = useState(false);
  const [selected, select] = useState(null);
  const location = useLocation();
  const [notice, notify] = useState(location.state?.message || "");
  const search = useSearch(filters.search);
  const pending = search !== filters.search.trim();
  const query = useQuery({ ...filters, search }, { skip: pending, refetchOnMountOrArgChange: true });
  const busy = pending || query.isFetching || query.isLoading;
  const result = !busy && !query.error && query.currentData;
  const meta = result?.meta;
  const View = board ? TaskBoard : TaskTable;
  if (!busy && meta && filters.page > Math.max(1, meta.totalPages)) set({ ...filters, page: Math.max(1, meta.totalPages) });
  function change(values) {
    set({ ...filters, page: 1, ...values });
    notify("");
  }
  return <div className="space-y-4 text-sm text-[var(--color-text-primary)]">
    <PageHeader title={title} section="Workspace" icon={ClipboardList}>
      {staff && scope !== "all" && <Link className={control} to="/tasks">All Tasks</Link>}
      {!staff && scope !== "mine" && <Link className={control} to="/employee/tasks">My Tasks</Link>}
      {canViewTeamTasks(role) && scope !== "team" && <Link className={control} to="/tasks/team">Team Tasks</Link>}
      {taskScopes(role).length > 0 && <button className={action} onClick={() => create(true)}>Create task</button>}
    </PageHeader>
    {creating && <TaskCreateModal onClose={() => create(false)} onCreated={task => {
      create(false);
      notify("Task created.");
      select(task.id);
    }} />}
    {notice && <div role="status" className="fixed right-5 top-5 z-50 rounded-xl shadow-lg bg-[var(--color-success-bg)] p-3">{notice} <button aria-label="Dismiss" onClick={() => notify("")}>&times;</button></div>}
    {result && <TaskStats tasks={result.data} />}
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <input type="search" className={control + " min-w-0 flex-auto"} placeholder="Search task titles" aria-label="Search task titles"
          maxLength={80} value={filters.search} onChange={e => change({ search: e.target.value })} />
        {[["status", statuses], ["priority", priorities]].map(([key, options]) =>
          <select key={key} className={control} aria-label={key} value={filters[key]} onChange={e => change({ [key]: e.target.value })}>
            <option value="">{key === "status" ? "All statuses" : "All priorities"}</option>
            {Object.entries(options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>)}
        <button className={control} aria-pressed={!board} aria-label="Table" onClick={() => toggle(false)}><List size={18} /></button>
        <button className={control} aria-pressed={board} aria-label="Board" onClick={() => toggle(true)}><LayoutGrid size={18} /></button>
      </div>
      {busy ? <div role="status" className="flex justify-center gap-2 p-8"><LoaderCircle className="animate-spin" /> Loading tasks…</div>
        : query.error ? <p role="alert" className="p-6">{query.error.message} <button className={control} onClick={query.refetch}>Retry</button></p>
        : result?.data.length ? <View tasks={result.data} onViewDetails={task => select(task.id)} />
        : <p className="p-10 text-center">No tasks found.</p>}
      <ProjectPagination label="Task pages" {...{ meta, busy }} page={filters.page} pageSize={filters.pageSize}
        onPage={page => change({ page })} onSize={pageSize => change({ pageSize })} />
    </section>
    {selected && <TaskViewModal id={selected} onClose={message => { select(null); notify(message); }} />}
  </div>;
}