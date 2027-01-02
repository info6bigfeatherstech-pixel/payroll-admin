import { CircleDashed, Clock3, CheckCircle2, Ban, CalendarDays, ArrowUpRight, Inbox, Flag, Users } from "lucide-react";
import { OverallProgress } from "./TaskProgress";
import { priorities } from "../../services/taskFields";

const columns = [
  ["TODO", "To Do", CircleDashed, "bg-amber-100 text-amber-800", "border-amber-300 bg-amber-50/70"],
  ["IN_PROGRESS", "In Progress", Clock3, "bg-indigo-100 text-indigo-800", "border-indigo-300 bg-indigo-50/70"],
  ["DONE", "Done", CheckCircle2, "bg-emerald-100 text-emerald-800", "border-emerald-300 bg-emerald-50/70"],
  ["BLOCKED", "Blocked", Ban, "bg-rose-100 text-rose-800", "border-rose-300 bg-rose-50/70"],
  ["CANCELLED", "Cancelled", Ban, "bg-violet-100 text-violet-800", "border-violet-300 bg-violet-50/70"],
];
const priorityStyle = {
  URGENT: "bg-rose-50 text-rose-700",
  HIGH: "bg-orange-50 text-orange-800",
  MEDIUM: "bg-blue-50 text-blue-700",
  LOW: "bg-slate-100 text-slate-600",
};
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function TaskCard({ task, onViewDetails, title, tone }) {
  const people = task.assignees || [];
  return <button type="button" onClick={() => onViewDetails(task)} aria-haspopup="dialog"
    className="group block w-full space-y-2.5 rounded-lg border border-slate-200 bg-[var(--color-surface)] p-3 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-blue-500">
    <span className="flex items-center gap-2">
      <span className={"inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold " + priorityStyle[task.priority]}>
        <Flag size={12} />{priorities[task.priority]}<span className="sr-only"> priority</span>
      </span>
      {task.project && <span className="truncate rounded bg-violet-50 px-2 py-1 text-[11px] font-medium text-violet-800">{task.project.name}</span>}
      <ArrowUpRight size={16} className="ml-auto shrink-0 text-slate-400 group-hover:text-blue-600" />
    </span>
    <strong className="block break-words text-sm leading-5">{task.title}</strong>
    <OverallProgress task={task} compact />
    <span className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2 text-[11px] text-[var(--color-text-secondary)]">
      <span className={"flex items-center gap-1.5 " + (task.overdue ? "font-semibold text-[var(--color-danger)]" : "")}>
        <CalendarDays size={14} />{task.overdue && "Overdue · "}
        {task.dueDate ? <time dateTime={task.dueDate}>{dateFormat.format(new Date(task.dueDate))}</time> : "No deadline"}
      </span>
      <span className={"rounded-md px-2 py-1 font-semibold " + tone}>{title}</span>
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Users size={14} />
        {people.length ? people.length + (people.length === 1 ? " assignee" : " assignees") : "Unassigned"}
      </span>
    </span>
  </button>;
}

export default function TaskBoard({ tasks, onViewDetails }) {
  const sections = Object.fromEntries(columns.map(([status, title, Icon, tone, panel]) => {
      const rows = tasks.filter(task => task.status === status);
      if (!rows.length && ["BLOCKED", "CANCELLED"].includes(status)) return [status, null];
      return [status, <section key={status} aria-label={title}
        className={"min-w-0 overflow-hidden rounded-xl border " + panel}>
        <h3 className={"flex items-center gap-2 border-b border-black/5 px-3 py-2.5 text-sm font-bold " + tone}>
          <Icon size={15} />
          {title}
          <span className="ml-auto rounded-md bg-white/75 px-2 py-0.5 tabular-nums">
            {rows.length}<span className="sr-only"> on this page</span>
          </span>
        </h3>
        <div className="space-y-2.5 p-2.5">
          {rows.map(task => <TaskCard title={title} tone={tone} key={task.id} task={task} onViewDetails={onViewDetails} />)}
          {!rows.length && <p className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] py-8 text-xs text-[var(--color-text-secondary)]">
            <Inbox size={22} />No tasks on this page
          </p>}
        </div>
      </section>];
  }));

  return <div className="grid items-start gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3 sm:p-4 md:grid-cols-2 xl:grid-cols-3">
    <div className="contents md:flex md:min-w-0 md:flex-col md:gap-4">
      {sections.TODO}
      {sections.BLOCKED && <div className="order-last min-w-0">{sections.BLOCKED}</div>}
    </div>
    <div className="contents md:flex md:min-w-0 md:flex-col md:gap-4">
      {sections.IN_PROGRESS}
      {sections.CANCELLED && <div className="order-last min-w-0">{sections.CANCELLED}</div>}
    </div>
    {sections.DONE}
  </div>;
}
