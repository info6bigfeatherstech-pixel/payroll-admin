import { useState } from "react";
import { CalendarDays, Plus, Search, RefreshCw, Eye, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarRange } from "lucide-react";
import { officeDate } from "../utils/companyTime";
import PageHeader from "../components/PageHeader";
import DirectoryDialog, { action, field } from "../components/DirectoryDialog";
import HolidayForm from "../components/holidays/HolidayForm";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";
import HolidayImpact from "../components/holidays/HolidayImpact";
import { filterError, useGetHolidaysQuery, useLazyGetHolidayByIdQuery, useCreateHolidayMutation,
  useUpdateHolidayMutation, useDeleteHolidayMutation } from "../services/holidayApi";

const years = Array.from({ length: 101 }, (_, index) => String(2000 + index));
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const tool = "inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition hover:bg-[var(--color-surface-secondary)] disabled:opacity-40";
const muted = "text-[var(--color-text-secondary)]";
const blue = "text-[var(--color-accent-dark)]";

function DateTile({ date }) {
  return <time dateTime={date} className="flex w-14 shrink-0 flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-center shadow-sm">
    <span className="bg-[var(--color-accent-light)] py-1 text-[10px] font-bold uppercase tracking-widest text-[var(--color-accent-dark)]">{monthFormat.format(new Date(date))}</span>
    <span className="py-1 text-lg font-bold leading-6">{date.slice(-2)}</span>
  </time>;
}

function Overview({ holidays, today }) {
  const upcoming = today && holidays.find(item => item.date >= today);
  return <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-b border-[var(--color-border)] bg-gradient-to-r from-[var(--color-accent-light)] to-transparent p-5 sm:px-6">
    <div className="flex min-w-0 flex-1 basis-56 items-center gap-4">
      {upcoming ? <DateTile date={upcoming.date} /> : <CalendarRange size={30} className={blue} />}
      <div className="min-w-0">
        <p className={"text-[11px] font-bold uppercase tracking-widest " + blue}>{upcoming ? upcoming.date === today ? "Today" : "Next holiday" : "Company calendar"}</p>
        <h2 className="mt-1 break-words text-lg font-semibold tracking-tight">{upcoming ? upcoming.name : "Holiday schedule"}</h2>
        <p className={"text-xs " + muted}>{upcoming ? dateFormat.format(new Date(upcoming.date)) : "Company-wide holidays in this period"}</p>
      </div>
    </div>
    <dl className="flex gap-6 sm:gap-10">
      <div><dt className={"text-xs " + muted}>Total holidays</dt><dd className="mt-1 text-2xl font-semibold">{holidays.length}</dd></div>
      {today && <div className="border-l border-[var(--color-border)] pl-6"><dt className={"text-xs " + muted}>After today</dt><dd className="mt-1 text-2xl font-semibold">{holidays.filter(item => item.date > today).length}</dd></div>}
    </dl>
  </div>;
}
const columns = { name: "Holiday", date: "Date", weekdayName: "Day", description: "Description" };
const panel = "rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]";

function HolidayDialog({ mode, row, loading, error, retry, close, saved }) {
  const [create, creating] = useCreateHolidayMutation();
  const [update, updating] = useUpdateHolidayMutation();
  const [remove, removing] = useDeleteHolidayMutation();
  const busy = creating.isLoading || updating.isLoading || removing.isLoading;
  const selected = row;
  async function save(body) {
    const operation = mode === "delete" ? remove(row.id) : row ? update({ id: row.id, ...body }) : create(body);
    const result = await operation.unwrap();
    saved(result, mode === "delete" ? "deleted" : row ? "updated" : "created");
  }
  if (mode === "details" || loading || error) {
    return <DirectoryDialog title="Holiday Details" icon={CalendarDays} section="Company-wide holiday" onClose={close}>
      {error ? <p role="alert" className="p-5">{error.message} <button className="underline" onClick={retry}>Retry</button></p>
        : loading ? <p role="status" className="p-5">Loading holiday...</p>
        : <dl className="grid gap-4 break-words p-6 sm:grid-cols-2">
          {Object.entries(columns).map(([key,title]) =>
            <div key={key} className={key === "name" || key === "description" ? "col-span-full" : ""}><dt className="mb-1 text-xs font-semibold text-[var(--color-text-secondary)]">{title}</dt><dd className="whitespace-pre-wrap">{selected[key] || "None"}</dd></div>)}
        </dl>}
    </DirectoryDialog>;
  }
  return <HolidayForm initial={selected} deleting={mode === "delete"} onSave={save} onClose={close} busy={busy} />;
}

export default function HolidayManagement() {
  const { role } = useWorkspace();
  if (!hasPermission(role, PERMISSIONS.HOLIDAYS_VIEW)) return <p role="alert">Access denied.</p>;
  return <Calendar key={role} manage={hasPermission(role, PERMISSIONS.HOLIDAYS_MANAGE)} />;
}

function Calendar({ manage }) {
  const { timezone } = useWorkspace();
  const today = timezone ? officeDate(timezone) : null;
  const currentYear = today?.slice(0, 4) || String(new Date().getFullYear());
  const defaults = () => ({ search: "", year: currentYear, from: "", to: "" });
  const [filters, setFilters] = useState(defaults);
  const [dialog, setDialog] = useState(null);
  const [loadDetail] = useLazyGetHolidayByIdQuery();
  async function open(mode, row) {
    const pending = { mode, row, loading: true };
    setDialog(pending);
    const request = loadDetail(row.id);
    const { data, error } = await request;
    // Keep a stable edit snapshot and avoid refetching a deleted record on invalidation.
    request.unsubscribe();
    setDialog(active => active === pending ? { mode, row: error ? row : data, error } : active);
  }
  const [notice, notify] = useState(null);
  const [requested, setPage] = useState(1);
  const { year, from, to, search } = filters;
  const invalid = filterError(filters);
  const query = useGetHolidaysQuery(year ? { year } : { from, to }, { skip: !!invalid });
  const holidays = query.currentData || [];
  const rows = holidays.filter(row => [row.name, row.description].some(value =>
    value?.toLowerCase().includes(search.trim().toLowerCase())));
  const page = Math.min(requested, Math.max(1, Math.ceil(rows.length / 10)));
  function filter(values) {
    setFilters(values);
    setPage(1);
  }
  function control(key) {
    return { className: field, value: filters[key], onChange: e => {
      const reset = key === "year" ? { from: "", to: "" } : key === "search" ? {} : { year: "" };
      filter({ ...filters, ...reset, [key]: e.target.value });
    } };
  }
  function saved(result, verb) {
    notify({ ...result, verb });
    setDialog(null);
    if (verb !== "deleted" && (invalid || (year ? !result.date.startsWith(year) : result.date < from || result.date > to))) {
      filter({ ...defaults(), year: result.date.slice(0, 4) });
    }
  }
  return <div className="space-y-5 text-sm">
    <PageHeader section="Attendance" icon={CalendarDays} title="Holiday Management"
      description="View holiday dates and plan time off across the company.">
      {manage && <button className={action + " inline-flex items-center gap-2"} onClick={() => setDialog({ mode: "form" })}><Plus size={16} />Add Holiday</button>}
    </PageHeader>
    {notice && manage && <div role="status" className="rounded-xl bg-emerald-100 p-4 text-emerald-900">
      <button className="float-right underline" onClick={() => notify(null)}>Dismiss</button>
      <strong>{notice.name} ({notice.date}) {notice.verb}.</strong>
      <HolidayImpact impact={notice.impact} />
    </div>}
    <section className={panel + " overflow-hidden shadow-sm"}>
      {!invalid && !query.isError && query.currentData && <Overview holidays={holidays} today={today} />}
      <div role="group" aria-label="Holiday filters" className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] p-4 sm:px-6">
        <label className="relative min-w-0 flex-1 basis-52">
          <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input {...control("search")} aria-label="Search holidays" className={field + " !mt-0 !pl-10"} type="search" placeholder="Search holidays" />
        </label>
        <div className="flex rounded-xl bg-[var(--color-surface-secondary)] p-1">
          {["Year", "Date range"].map((label, index) => {
            const active = index === 0 ? !!year : !year;
            return <button key={label} aria-pressed={active} className={tool + (active ? " bg-[var(--color-surface)] shadow-sm " + blue : " " + muted)}
              onClick={() => !active && filter(index === 0 ? { ...defaults(), search } :
                { search, year: "", from: year + "-01-01", to: year + "-12-31" })}>{label}</button>;
          })}
        </div>
        {year ? <select {...control("year")} aria-label="Holiday year" className={field + " !mt-0 !w-auto !pr-8"}>
          {years.map(value => <option key={value}>{value}</option>)}
        </select> : <div className="flex min-w-0 flex-wrap items-center gap-2">
          <label className="text-xs font-medium">From<input {...control("from")} type="date" min="2000-01-01" max="2100-12-31" /></label>
          <label className="text-xs font-medium">To<input {...control("to")} type="date" min={from || "2000-01-01"} max="2100-12-31" /></label>
        </div>}
        {(search || year !== currentYear) && <button className={tool + " " + blue} onClick={() => filter(defaults())}>Clear filters</button>}
        <button aria-label="Refresh holidays" title="Refresh holidays" className={tool + " border border-[var(--color-border)]"} disabled={!!invalid || query.isFetching} onClick={query.refetch}>
          <RefreshCw size={16} className={query.isFetching ? "motion-safe:animate-spin" : ""} />
        </button>
      </div>
      {invalid ? <p role="alert" className="p-5">{invalid}</p>
        : query.isError ? <p role="alert" className="p-5">{query.error.message} <button className="underline" onClick={query.refetch}>Retry</button></p>
        : query.isFetching || !query.currentData ? <p role="status" className="p-5">Loading holidays...</p>
        : !rows.length ? <div className="p-10 text-center" role="status"><CalendarDays className="mx-auto mb-3" />
          {holidays.length ? "No matching holidays." : "No holidays for this period."}</div>
        : <>
          <ul aria-label="Holidays" className="divide-y divide-[var(--color-border)]">
            {rows.slice((page - 1) * 10, page * 10).map(row =>
              <li key={row.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4 transition-colors hover:bg-[var(--color-surface-secondary)] sm:px-6">
                <div className="flex min-w-0 flex-1 basis-64 items-center gap-4">
                  <DateTile date={row.date} />
                  <div className="min-w-0">
                    <h3 className="break-words text-base font-semibold">{row.name}</h3>
                    <p className={"mt-0.5 text-xs " + muted}>{row.weekdayName} &middot; {dateFormat.format(new Date(row.date))}</p>
                    {row.description && <p className={"mt-1 line-clamp-2 break-words text-sm " + muted}>{row.description}</p>}
                  </div>
                </div>
                <div className="ml-auto flex flex-wrap items-center">
                  <button className={tool + " " + blue} onClick={() => open("details", row)}><Eye size={15} />Details</button>
                  {manage && <>
                    <button className={tool} onClick={() => open("form", row)}><Pencil size={14} />Edit</button>
                    <button className={tool + " text-red-600"} onClick={() => open("delete", row)}><Trash2 size={15} />Delete</button>
                  </>}
                </div>
              </li>)}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] px-4 py-3 text-xs sm:px-6">
            <span className={muted}>Showing {(page - 1) * 10 + 1}&ndash;{Math.min(page * 10, rows.length)} of {rows.length}</span>
            <div className="flex items-center gap-2">
              <button disabled={page === 1} className={tool} onClick={() => setPage(page - 1)}><ChevronLeft size={14} />Previous</button>
              {page} / {Math.ceil(rows.length / 10)}
              <button disabled={page * 10 >= rows.length} className={tool} onClick={() => setPage(page + 1)}>Next<ChevronRight size={14} /></button>
            </div>
          </div>
        </>}
    </section>
    {dialog && (manage || dialog.mode === "details") &&
      <HolidayDialog {...dialog} retry={() => open(dialog.mode, dialog.row)} close={() => setDialog(null)} saved={saved} />}
  </div>;
}
