import { createPortal } from "react-dom";
import { CorrectionForm, CorrectionHistory } from "../components/attendance/Corrections";
import { useState } from "react";
import { Calculator, CalendarDays, Download, Plus } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import { useDailyRecordsQuery } from "../services/attendanceApi";
import { officeDate } from "../services/attendanceData";
import { csvText, filterRecords } from "../services/attendanceRecords";
import LeaveReport from "../components/reports/LeaveReport";
import MonthlySummary from "../components/attendance/MonthlySummary";
import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceTable from "../components/attendance/AttendanceTable";
import { AttendanceForm, RecordDetails } from "../components/attendance/AttendanceDialogs";

function ExportButton({ disabled, onClick }) {
  return <button type="button" disabled={disabled} onClick={onClick}
    className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-md disabled:opacity-50">
    <Download size={17} /> Export CSV
  </button>;
}

function LoadError({ request }) {
  return <p role="alert" className="text-sm text-[var(--color-danger)]">{request.error.message} <button className="underline" onClick={request.refetch}>Retry</button></p>;
}

export default function Attendance({ report = false }) {
  const { role } = useWorkspace();
  const canCorrect = !report && hasPermission(role, PERMISSIONS.ATTENDANCE_CORRECT);
  const [history, setHistory] = useState(null);
  const canCreate = !report && hasPermission(role, PERMISSIONS.ATTENDANCE_CREATE);
  const canExport = hasPermission(role, report ? PERMISSIONS.REPORTS_EXPORT : PERMISSIONS.ATTENDANCE_EXPORT);
  const [selectedDate, setSelectedDate] = useState(officeDate);
  const [headerActions, setHeaderActions] = useState(null);
  const [monthly, setMonthly] = useState(false);
  const [punches, setPunches] = useState(false);
  const [query, setQuery] = useState("");
  const [punchStatus, setPunchStatus] = useState("");
  const [filter, setFilter] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const collection = punches ? "punches" : "attendance";
  const valid = !!selectedDate && selectedDate <= officeDate();
  const options = { skip: !!history || monthly || !valid, refetchOnMountOrArgChange: true, pollingInterval: selectedDate === officeDate() ? 60000 : 0 };
  const records = useDailyRecordsQuery({ collection, date: selectedDate }, options);
  const summary = useDailyRecordsQuery({ collection: "attendance/summary", date: selectedDate }, { ...options, skip: !!history || monthly || punches || !valid });
  const rows = filterRecords(records.currentData || [], query, filter, punches, punchStatus);

  function changeView(logs, date) {
    setHistory(null);
    setMonthly(false);
    setPunches(logs);
    setSelectedDate(date);
    setQuery("");
    setFilter("");
    setPunchStatus("");
    setNotice(null);
  }
  function showHistory(employee) {
    setHistory({ employee });
    setMonthly(false);
    setNotice(null);
  }
  function open(mode) {
    setNotice(null);
    setDialog({ mode });
  }
  function saved(date, text, failed) {
    changeView(dialog.mode === "manual", date);
    setNotice({ text, failed });
    setDialog(null);
  }
  function handleExport() {
    const blob = new Blob(["\uFEFF", csvText(rows, punches)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = collection + "-" + selectedDate + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return <div className="space-y-7 text-[var(--color-text-primary)]">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 shadow-sm sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" />
        <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-[var(--color-surface-hover)] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-light)] px-3 py-1.5">
              <CalendarDays
                size={15}
                className="text-[var(--color-accent-dark)]"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent-dark)]">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              {report ? "Attendance and Leave Reports" : "Attendance Management"}
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              {report ? "Filter attendance, punch logs or leave requests and export matching records." : "Monitor daily attendance, review shifts and track employee punches."}
            </p>
          </div>

          <div ref={setHeaderActions} className="flex flex-wrap items-center gap-3">
            {canCreate && <button
              onClick={() => open("manual")}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <Plus size={16} />
              Add Manual Punch
            </button>}
            {canCreate && <button
              onClick={() => open("calculate")}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <Calculator size={16} />
              Calculate Attendance
            </button>}

            {canCorrect && <button className="rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-accent)]" onClick={() => open("add")}>Add Correction</button>}
            {canExport && !history && !monthly && <ExportButton disabled={!rows.length || !!records.error} onClick={handleExport} />}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 rounded-xl bg-[var(--color-surface-secondary)] p-1 sm:inline-flex sm:flex-wrap">
        {(report ? ["Attendance Records", "Punch Logs", "Leave Requests"] : ["Attendance Records", "Punch Logs", "Monthly Summary", "Corrections"]).map((name, i) =>
          <button key={name} aria-pressed={history ? i === 3 : monthly ? i === 2 : i === Number(punches)} onClick={() => {
            if (i === 3) return showHistory();
            changeView(i === 1, selectedDate);
            setMonthly(i === 2);
          }}
            className={"rounded-lg px-1 py-2.5 text-xs font-semibold sm:px-4 sm:text-sm " + ((history ? i === 3 : monthly ? i === 2 : i === Number(punches)) ? "bg-[var(--color-surface)] shadow-sm" : "text-[var(--color-text-muted)]")}>{name}</button>)}
      </div>
      {history ? <CorrectionHistory key={history.employee?.id || "all"} employee={history.employee} /> : monthly ? (report ? <LeaveReport
        renderExport={props => canExport && headerActions && createPortal(<ExportButton {...props} />, headerActions)}
      /> : <MonthlySummary />) : <>
      {notice && <p role="status" className={"break-words text-sm font-semibold " + (notice.failed ? "text-[var(--color-warning)]" : "text-[var(--color-success)]")}>{notice.text}</p>}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            {punches ? "Daily Punch Logs" : "Daily Attendance Overview"}
          </h2>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {punches ? "Punches recorded on the selected office date (IST)." : "Summary and employee records by shift date (IST)."}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 shadow-sm">
          <div className="rounded-lg bg-[var(--color-accent-light)] p-2 text-[var(--color-accent-dark)]">
            <CalendarDays size={18} />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="attendance-date"
              className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-light)]"
            >
              Select Date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              max={officeDate()} onChange={e => changeView(punches, e.target.value)}
              className="mt-0.5 w-full border-none bg-transparent text-sm font-semibold text-[var(--color-text-secondary)] outline-none"
            />
          </div>
        </div>
      </div>

      {!valid ? <p role="alert">Select today or an earlier date.</p> : <>
        {!punches && (summary.error ? <LoadError request={summary} /> : summary.currentData ?
          <AttendanceStats records={summary.currentData} /> : <p role="status">Loading summary...</p>)}
        {records.error ? <LoadError request={records} /> : records.currentData ?
          <AttendanceTable key={collection + selectedDate} records={rows} punches={punches} query={query} setQuery={setQuery}
            onCorrect={canCorrect ? (mode, row) => setDialog({ mode, row }) : null}
            onHistory={report ? null : showHistory}
            punchStatus={punchStatus} setPunchStatus={setPunchStatus}
            filter={filter} setFilter={setFilter} onView={id => setDialog({ mode: "view", id })} /> :
          <p role="status">Loading records...</p>}
      </>}
      </>}
      {dialog?.mode === "view" && <RecordDetails onCorrect={canCorrect && punches ? (mode, row) => setDialog({ mode, row }) : null} collection={collection} id={dialog.id} onClose={() => setDialog(null)} />}
      {canCorrect && ["add", "ignore", "restore"].includes(dialog?.mode) &&
        <CorrectionForm action={dialog.mode} row={dialog.row} date={valid ? selectedDate : officeDate()}
          onClose={() => setDialog(null)} onSaved={item => {
            changeView(true, item.punch.officeDate);
            setDialog(null);
            setNotice({ text: "Correction saved. Attendance recalculated for shift " + item.shiftDate + "." });
          }} />}
      {canCreate && ["manual", "calculate"].includes(dialog?.mode) && <AttendanceForm manual={dialog.mode === "manual"}
        date={valid ? selectedDate : officeDate()} onClose={() => setDialog(null)} onSaved={saved} />}
    </div>;
}
