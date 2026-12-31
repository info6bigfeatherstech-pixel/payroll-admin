import DirectoryDialog from "../components/DirectoryDialog";
import MonthlyHistory from "../components/attendance/MonthlyHistory";
import { MonthNotice } from "../components/attendance/MonthGuard";
import { useMonthGuard } from "../components/attendance/useMonthGuard";
import CompanyTimeBoundary from "../components/CompanyTimeBoundary";
import WorkspacePicker from "../components/WorkspacePicker";
import ReportPicker, { ReportMetrics } from "../components/reports/ReportPicker";
import PageHeader from "../components/PageHeader";
import { createPortal } from "react-dom";
import { CorrectionForm, CorrectionHistory } from "../components/attendance/Corrections";
import { useState } from "react";
import { Calculator, CalendarDays, Download, Plus, FileSpreadsheet, Fingerprint, CircleCheck, Ban, Users } from "lucide-react";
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

export default function Attendance(props) {
  return <CompanyTimeBoundary><AttendanceContent {...props} /></CompanyTimeBoundary>;
}

function AttendanceContent({ report = false }) {
  const { timezone, role } = useWorkspace();
  const canCorrect = !report && hasPermission(role, PERMISSIONS.ATTENDANCE_CORRECT);
  const [history, setHistory] = useState(null);
  const canCreate = !report && hasPermission(role, PERMISSIONS.ATTENDANCE_CREATE);
  const canExport = hasPermission(role, report ? PERMISSIONS.REPORTS_EXPORT : PERMISSIONS.ATTENDANCE_EXPORT);
  const [selectedDate, setSelectedDate] = useState(() => officeDate(timezone));
  const [headerActions, setHeaderActions] = useState(null);
  const [monthly, setMonthly] = useState(false);
  const [punches, setPunches] = useState(false);
  const [query, setQuery] = useState("");
  const [punchStatus, setPunchStatus] = useState("");
  const [filter, setFilter] = useState("");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const collection = punches ? "punches" : "attendance";
  const valid = !!selectedDate && selectedDate <= officeDate(timezone);
  const options = { skip: !!history || monthly || !valid, refetchOnMountOrArgChange: true, pollingInterval: selectedDate === officeDate(timezone) ? 60000 : 0 };
  const actionDate = valid && !history && !monthly ? selectedDate : officeDate(timezone);
  const guard = useMonthGuard(actionDate, actionDate, { enabled: canCreate || canCorrect });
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
    if (guard.blocked) return;
    setNotice(null);
    setDialog({ mode });
  }
  function saved(date, text, failed) {
    changeView(dialog.mode === "manual", date);
    setNotice({ text, failed });
    setDialog(null);
  }
  function handleExport() {
    const blob = new Blob(["\uFEFF", csvText(rows, punches, timezone)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = collection + "-" + selectedDate + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
  return <div className="space-y-4 text-[var(--color-text-primary)]">
      {/* Page Header */}
      <PageHeader section={report ? "Workspace insights" : "Workforce management"} icon={report ? FileSpreadsheet : CalendarDays}
        title={report ? "Attendance and Leave Reports" : "Attendance Management"}
        description={report ? "Filter attendance, punch logs or leave requests and export matching records." : "Monitor daily attendance, review shifts and track employee punches."}>
        <div ref={setHeaderActions} className="flex flex-wrap items-center gap-3">
            {canCreate && <button disabled={guard.blocked}
              onClick={() => open("manual")}
              className="disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <Plus size={16} />
              Add Manual Punch
            </button>}
            {canCreate && <button disabled={guard.blocked}
              onClick={() => open("calculate")}
              className="disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <Calculator size={16} />
              Calculate Attendance
            </button>}

            {canCorrect && <button disabled={guard.blocked} className="disabled:opacity-50 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-accent)]" onClick={() => open("add")}>Add Correction</button>}
            {canExport && !history && !monthly && <ExportButton disabled={!rows.length || !!records.error} onClick={handleExport} />}
          </div>
      </PageHeader>
      {(canCreate || canCorrect) && <MonthNotice guard={guard} />}

      {report ? <ReportPicker active={monthly ? 2 : Number(punches)} onChange={index => {
        changeView(index === 1, selectedDate);
        setMonthly(index === 2);
      }} /> : <WorkspacePicker label="Attendance" items={["Attendance Records", "Punch Logs", "Monthly Summary", "Corrections"]}
        active={history ? 3 : monthly ? 2 : Number(punches)} onChange={index => {
          if (index === 3) return showHistory();
          changeView(index === 1, selectedDate);
          setMonthly(index === 2);
        }} />}
      {history ? <CorrectionHistory key={history.employee?.id || "all"} employee={history.employee} /> : monthly ? (report ? <LeaveReport
        renderExport={props => canExport && headerActions && createPortal(<ExportButton {...props} />, headerActions)}
      /> : <MonthlySummary />) : <>
      {notice && <p role="status" className={"break-words text-sm font-semibold " + (notice.failed ? "text-[var(--color-warning)]" : "text-[var(--color-success)]")}>{notice.text}</p>}
      <div className="workspace-panel flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <span className="hidden size-11 shrink-0 place-items-center rounded-2xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)] sm:grid">{punches ? <Fingerprint /> : <CalendarDays />}</span>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            {punches ? "Daily Punch Logs" : "Daily Attendance Overview"}
          </h2>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            {punches ? "Punches recorded on the selected office date (" + timezone + ")." : "Summary and employee records by shift date (" + timezone + ")."}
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
              max={officeDate(timezone)} onChange={e => changeView(punches, e.target.value)}
              className="mt-0.5 w-full border-none bg-transparent text-sm font-semibold text-[var(--color-text-secondary)] outline-none"
            />
          </div>
        </div>
      </div>

      {!valid ? <p role="alert">Select today or an earlier date.</p> : <>
        {!punches && (summary.error ? <LoadError request={summary} /> : summary.currentData ?
          <AttendanceStats records={summary.currentData} /> : <p role="status">Loading summary...</p>)}
        {report && punches && records.currentData && !records.error && <ReportMetrics items={[
          ["Matching punches", rows.length, Fingerprint, "bg-amber-50 text-amber-800"],
          ["Active", rows.filter(row => !row.isIgnored).length, CircleCheck, "bg-emerald-50 text-emerald-700"],
          ["Ignored", rows.filter(row => row.isIgnored).length, Ban, "bg-rose-50 text-rose-700"],
          ["Employees", new Set(rows.map(row => row.employee?.id || row.employee?.employeeCode).filter(Boolean)).size, Users, "bg-blue-50 text-blue-700"],
        ]} />}
        {records.error ? <LoadError request={records} /> : records.currentData ?
          <AttendanceTable key={collection + selectedDate} records={rows} punches={punches} query={query} setQuery={setQuery}
            correctionDisabled={guard.blocked} onCorrect={canCorrect ? (mode, row) => setDialog({ mode, row }) : null}
            onHistory={report ? null : showHistory}
            punchStatus={punchStatus} setPunchStatus={setPunchStatus}
            filter={filter} setFilter={setFilter} onView={id => setDialog({ mode: "view", id })} /> :
          <p role="status">Loading records...</p>}
      </>}
      </>}
      {dialog?.mode === "month" && (
        <DirectoryDialog section="Attendance" title="Monthly attendance" icon={CalendarDays}
          onClose={() => setDialog(null)}
          headerAction={<button type="button" onClick={() => setDialog({ mode: "view", id: dialog.id })}
            className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20">
            Back to day
          </button>}>
          <MonthlyHistory subject={dialog.employee} initialMonth={dialog.month} />
        </DirectoryDialog>
      )}
      {dialog?.mode === "view" && <RecordDetails
        onMonth={!punches && hasPermission(role, PERMISSIONS.ATTENDANCE_VIEW)
          ? (employee, month) => setDialog({ mode: "month", id: dialog.id, employee, month })
          : undefined}
        onCorrect={canCorrect && punches ? (mode, row) => setDialog({ mode, row }) : null} collection={collection} id={dialog.id} onClose={() => setDialog(null)} />}
      {canCorrect && ["add", "ignore", "restore"].includes(dialog?.mode) &&
        <CorrectionForm action={dialog.mode} row={dialog.row} date={actionDate}
          onClose={() => setDialog(null)} onSaved={item => {
            changeView(true, item.punch.officeDate);
            setDialog(null);
            setNotice({ text: "Correction saved. Attendance recalculated for shift " + item.shiftDate + "." });
          }} />}
      {canCreate && ["manual", "calculate"].includes(dialog?.mode) && <AttendanceForm manual={dialog.mode === "manual"}
        date={actionDate} onClose={() => setDialog(null)} onSaved={saved} />}
    </div>;
}
