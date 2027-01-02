import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays, FolderKanban, ListChecks } from "lucide-react";
import { useMyTasksQuery } from "../../services/taskApi";
import { statuses, priorities } from "../../services/taskFields";
import { useProjectsQuery } from "../../services/projectApi";
import { useGetHolidaysQuery } from "../../services/holidayApi";

const options = { refetchOnMountOrArgChange: true };
const muted = "text-xs text-[var(--color-text-secondary)]";
const item = "flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] p-3 transition hover:border-[var(--color-accent-dark)] hover:bg-[var(--color-surface-secondary)]";
const holidayDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function Panel({ icon: Icon, title, to, children }) {
  return <section className="workspace-panel min-w-0 space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="directory-title"><Icon />{title}</h2>
      <Link to={to} aria-label={"View all " + title.toLowerCase()} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-dark)]">
        View all <ArrowUpRight size={15} />
      </Link>
    </header>
    {children}
  </section>;
}

function Results({ queries, label, children }) {
  const failed = queries.filter(query => query.error);
  if (failed.length) return <p role="alert" className="text-sm">{label} unavailable. <button className="underline" onClick={() => failed.forEach(query => query.refetch())}>Retry</button></p>;
  if (queries.some(query => !query.currentData)) return <p role="status" className={muted}>Loading {label.toLowerCase()}...</p>;
  return children;
}

const byDeadline = { pageSize: 5, sortBy: "dueDate", sortOrder: "asc" };

export function MyTasks({ date }) {
  // The API filters by one status at a time. Use totals for counts and merge only the nearest deadlines.
  const todo = useMyTasksQuery({ ...byDeadline, status: "TODO" }, options);
  const active = useMyTasksQuery({ ...byDeadline, status: "IN_PROGRESS" }, options);
  const blocked = useMyTasksQuery({ ...byDeadline, status: "BLOCKED" }, options);
  const queries = [todo, active, blocked];
  const tasks = queries.flatMap(query => query.currentData?.data || [])
    .sort((a, b) => (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31")).slice(0, 5);
  return <Panel icon={ListChecks} title="My Tasks" to="/employee/tasks">
    <Results queries={queries} label="Tasks">
      <div className="grid grid-cols-3 gap-2">
        {[["TODO", "bg-slate-100 text-slate-700"], ["IN_PROGRESS", "bg-blue-50 text-blue-800"], ["BLOCKED", "bg-rose-50 text-rose-800"]].map(([status, tone], i) =>
          <div key={status} className={"rounded-xl p-2.5 text-xs font-medium sm:p-3 " + tone}>
            {statuses[status]}<strong className="mt-1 block text-xl tabular-nums">{queries[i].currentData?.meta.total}</strong>
          </div>)}
      </div>
      {!tasks.length ? <p className={muted}>No open tasks.</p> : <ul className="space-y-2">
        {tasks.map(task => <li key={task.id}>
          <Link className={item} to={"/tasks/" + task.id}>
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-sm font-semibold">{task.title}</h3>
              {task.project && <p className={muted + " mt-1 truncate"}>{task.project.name}</p>}
              <div className={muted + " mt-2 flex flex-wrap items-center gap-2"}>
                <span>{statuses[task.status]}</span>
                <span className="rounded-md bg-[var(--color-surface-secondary)] px-1.5 py-0.5">{priorities[task.priority]} priority</span>
                <span className={task.overdue ? "font-semibold text-red-700" : task.dueDate === date ? "font-semibold text-amber-800" : ""}>
                  {!task.dueDate ? "No due date" : task.dueDate === date ? "Due today" :
                    (task.overdue ? "Overdue " : "Due ") + shortDate.format(new Date(task.dueDate))}
                </span>
              </div>
            </div>
            <div className="w-16 shrink-0 text-right text-xs font-semibold sm:w-24">
              {task.progressPercent}%
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: task.progressPercent + "%" }} />
              </div>
            </div>
          </Link>
        </li>)}
      </ul>}
    </Results>
  </Panel>;
}

export function ActiveProjects() {
  const query = useProjectsQuery({ pageSize: 3, status: "true" }, options);
  return <Panel title="Active projects" icon={FolderKanban} to="/projects">
    <Results queries={[query]} label="Projects">
      {query.currentData?.data.length ? <div className="space-y-2">
        <p className={muted}>Showing {query.currentData.data.length} of {query.currentData.meta.total} active projects</p>
        {query.currentData.data.map(project =>
          <Link key={project.id} className={item} to={"/projects/" + project.id}>
            <div className="min-w-0 break-words">
              <h3 className="text-sm font-semibold">{project.name}</h3>
              {project.manager && <p className={muted + " mt-1"}>Manager &middot; {project.manager.fullName}</p>}
            </div>
            <ArrowUpRight size={16} className="shrink-0" />
          </Link>)}
      </div> : <p className={muted}>No active projects.</p>}
    </Results>
  </Panel>;
}

export function UpcomingHolidays({ date }) {
  const end = new Date(date);
  end.setUTCDate(end.getUTCDate() + 89);
  const query = useGetHolidaysQuery({ from: date, to: end.toISOString().slice(0, 10) }, options);
  return <Panel title="Upcoming holidays" icon={CalendarDays} to="/holidays">
    <Results queries={[query]} label="Holidays">
      {query.currentData?.length ? <ul className="space-y-3">
        {query.currentData.slice(0, 3).map(day => <li key={day.id} className="flex items-center gap-3">
          <time dateTime={day.date} className="w-14 shrink-0 rounded-xl bg-[var(--color-accent-light)] p-2 text-center text-xs font-bold text-[var(--color-accent-dark)]">
            {day.date === date ? "Today" : holidayDate.format(new Date(day.date))}
          </time>
          <div className="min-w-0 break-words"><strong className="text-sm">{day.name}</strong>
            <p className={muted}>{day.weekdayName} &middot; {day.date.slice(0, 4)}</p>
          </div>
        </li>)}
      </ul> : <p className={muted}>No holidays in the next 90 days.</p>}
    </Results>
  </Panel>;
}
