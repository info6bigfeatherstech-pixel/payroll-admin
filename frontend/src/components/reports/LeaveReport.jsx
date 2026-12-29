import { useState } from "react";
import { useLeaveReportQuery } from "../../services/leaveApi";
import { leaveCsv, reportRows } from "../../services/leaveReport";
import { officeDate } from "../../services/attendanceData";
import { field } from "../DirectoryDialog";
import LeaveTable from "../leaves/LeaveTable";

const statuses = ["Pending", "Approved", "Rejected", "Cancelled"];
const button = "rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold disabled:opacity-40";

function initialFilters() {
  const today = officeDate();
  const month = today.slice(0, 7);
  const [year, number] = month.split("-").map(Number);
  const last = new Date(Date.UTC(year, number, 0)).toISOString().slice(0, 10);
  return { from: month + "-01", to: last, search: "", status: "", type: "", department: "" };
}

function options(records) {
  const names = new Map(records.filter(Boolean).map(item => [item.id, item.name]));
  return [...names].sort((a, b) => a[1].localeCompare(b[1])).map(([id, name]) =>
    <option key={id} value={id}>{name}</option>);
}

export default function LeaveReport({ renderExport }) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const { from, to } = filters;
  const valid = !!from && !!to && from <= to;
  const { currentData, isFetching, error, refetch } = useLeaveReportQuery(
    { from, to }, { skip: !valid, refetchOnMountOrArgChange: true },
  );
  const requests = currentData || [];
  const rows = reportRows(requests, filters);
  const pages = Math.max(1, Math.ceil(rows.length / 10));
  const current = Math.min(pages, page);
  const ready = valid && !error && !!currentData;

  function bind(name) {
    return { className: field, value: filters[name], onChange: event => {
      const reset = name === "from" || name === "to" ? { department: "", type: "" } : {};
      setFilters({ ...filters, ...reset, [name]: event.target.value });
      setPage(1);
    } };
  }

  function download() {
    const file = new Blob(["\uFEFF", leaveCsv(rows)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "leave-requests-" + from + "-to-" + to + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <section className="space-y-5 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">Leave requests {ready && "(" + rows.length + ")"}</h2>
      <button className={button} onClick={() => { setFilters(initialFilters()); setPage(1); }}>Reset filters</button>
      {renderExport({ disabled: !ready || isFetching || !rows.length, onClick: download })}
    </header>
    <div className="grid gap-3 text-xs font-semibold sm:grid-cols-2 xl:grid-cols-3">
      <label>From<input type="date" {...bind("from")} /></label>
      <label>To<input type="date" {...bind("to")} /></label>
      <label>Employee<input type="search" placeholder="Name or employee code" {...bind("search")} /></label>
      <label>Department<select {...bind("department")}><option value="">All departments</option>
        {options(requests.map(r => r.employee.department))}</select></label>
      <label>Leave type<select {...bind("type")}><option value="">All types</option>
        {options(requests.map(r => r.leaveType))}</select></label>
      <label>Status<select {...bind("status")}><option value="">All statuses</option>
        {statuses.map(s => <option key={s} value={s.toUpperCase()}>{s}</option>)}</select></label>
    </div>
    {!valid ? <p role="alert">Choose both dates with the end date on or after the start date.</p>
      : error ? <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>
      : !ready ? <p role="status">Loading leave requests...</p> : <>
        <p className="text-sm text-[var(--color-text-secondary)]">Requests overlapping this period are included. Days cover each entire request.</p>
        <dl className="stats-grid grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statuses.map(s => <div key={s} className="rounded-xl bg-[var(--color-surface-secondary)] p-3">
            <dt className="stat-label text-xs">{s}</dt>
            <dd className="stat-value text-xl font-bold">{rows.filter(r => r.status === s.toUpperCase()).length}</dd>
          </div>)}
        </dl>
        <LeaveTable rows={rows.slice((current - 1) * 10, current * 10)} />
        {pages > 1 && <footer className="flex items-center justify-between gap-2 text-xs">
          <button className={button} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          Page {current} of {pages}
          <button className={button} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </footer>}
      </>}
  </section>;
}
