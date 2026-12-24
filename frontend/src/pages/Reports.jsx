import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, FileSpreadsheet } from "lucide-react";

import ReportStats from "../components/reports/ReportStats";
import ReportFilters from "../components/reports/ReportFilters";
import ReportTable from "../components/reports/ReportTable";
import EmployeeReportSection from "../components/reports/EmployeeReportSection";
import ReportAutomationPanel from "../components/reports/ReportAutomationPanel";
import ReportTemplateModal from "../components/reports/ReportTemplateModal";
import ScheduledExportModal from "../components/reports/ScheduledExportModal";
import { useWorkspace } from "../context/WorkspaceContext";

import {
  reportSummary,
  attendanceReport,
  payrollReport,
  leaveReport,
} from "../data/reportData";
import { REPORT_COLUMNS, REPORT_TITLES } from "../data/reportSchemas";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const buildReportData = ({ reportType, month, year, selectedDate, employees, attendance, endOfDayReports, salaryRecords }) => {
  switch (reportType) {
    case "payroll":
      return payrollReport;
    case "salary-history":
      return salaryRecords
        .filter((record) =>
          record.month === monthNames[Number(month) - 1] &&
          String(record.year) === year
        )
        .map((record) => ({
          id: record.id,
          employeeId: record.employeeId,
          name: record.employeeName,
          department: record.department,
          basicSalary: record.basicSalary,
          allowances: record.allowances,
          deductions: record.deductions,
          grossSalary: Number(record.basicSalary || 0) + Number(record.allowances || 0),
          netSalary: record.netSalary,
          paymentDate: record.paymentDate || "Not Paid",
          status: record.status,
        }));
    case "end-of-day": {
      const attendanceByEmployee = new Map(
        attendance
          .filter((record) => record.date === selectedDate)
          .map((record) => [record.employeeId, record]),
      );
      const reportsByEmployee = new Map(
        endOfDayReports
          .filter((report) => report.date === selectedDate)
          .map((report) => [report.employeeId, report]),
      );
      return employees.map((employee) => {
        const record = attendanceByEmployee.get(employee.employeeId);
        const endOfDayReport = reportsByEmployee.get(employee.employeeId);
        return {
          id: `${selectedDate}-${employee.employeeId}`,
          employeeId: employee.employeeId,
          name: employee.name,
          department: employee.department || "—",
          checkIn: record?.checkIn && record.checkIn !== "--" ? record.checkIn : "—",
          checkOut: record?.checkOut && record.checkOut !== "--" ? record.checkOut : "—",
          workingHours: record?.workingHours && record.workingHours !== "--" ? record.workingHours : "—",
          status: record?.status || "No attendance record",
          method: record?.method && record.method !== "--" ? record.method : "—",
          workSummary: endOfDayReport?.workSummary || "—",
          pendingWork: endOfDayReport?.pendingWork || "—",
          reportStatus: endOfDayReport ? "Submitted" : "Not submitted",
          submittedAt: endOfDayReport?.submittedAt
            ? new Date(endOfDayReport.submittedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
            : "—",
        };
      });
    }
    case "leave":
      return leaveReport;
    default:
      return attendanceReport;
  }
};

const getColumns = (reportType, selectedKeys) => {
  const columns = REPORT_COLUMNS[reportType] || REPORT_COLUMNS.attendance;
  if (!selectedKeys?.length) return columns;
  const selected = new Set(selectedKeys);
  const filtered = columns.filter((column) => selected.has(column.key));
  return filtered.length ? filtered : columns;
};

const quoteCsvValue = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const downloadCsv = (rows, columns, fileName) => {
  const csvRows = [
    columns.map((column) => quoteCsvValue(column.label)).join(","),
    ...rows.map((row) => columns.map((column) => quoteCsvValue(row[column.key])).join(",")),
  ];
  const blob = new Blob(["\uFEFF", csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const getNextRunAt = (schedule, from = new Date()) => {
  const [hours, minutes] = schedule.time.split(":").map(Number);
  const next = new Date(from);
  next.setHours(hours, minutes, 0, 0);

  if (schedule.frequency === "weekly") {
    let daysUntil = (Number(schedule.dayOfWeek) - next.getDay() + 7) % 7;
    if (daysUntil === 0 && next <= from) daysUntil = 7;
    next.setDate(next.getDate() + daysUntil);
  } else if (schedule.frequency === "monthly") {
    const day = Number(schedule.dayOfMonth);
    next.setDate(day);
    if (next <= from) {
      next.setMonth(next.getMonth() + 1, day);
    }
  } else if (next <= from) {
    next.setDate(next.getDate() + 1);
  }

  return next.toISOString();
};

const Reports = () => {
  const {
    employees,
    attendance,
    endOfDayReports,
    salaryRecords,
    reportTemplates,
    setReportTemplates,
    scheduledExports,
    setScheduledExports,
  } = useWorkspace();
  const [reportType, setReportType] = useState("attendance");
  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2026");
  const [selectedDate, setSelectedDate] = useState(getTodayDate);
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [templateDraft, setTemplateDraft] = useState(null);
  const [scheduleDraft, setScheduleDraft] = useState(null);
  const [feedback, setFeedback] = useState("");
  const processedSchedules = useRef(new Set());

  const reportData = useMemo(() => buildReportData({
    reportType,
    month,
    year,
    selectedDate,
    employees,
    attendance,
    endOfDayReports,
    salaryRecords,
  }), [reportType, month, year, selectedDate, employees, attendance, endOfDayReports, salaryRecords]);
  const activeTemplate = reportTemplates.find((template) => template.id === activeTemplateId);
  const templateIsActive = activeTemplate?.reportType === reportType;
  const currentColumns = getColumns(reportType, templateIsActive ? activeTemplate.columns : null);
  const reportPeriod = reportType === "end-of-day" ? selectedDate : `${month}-${year}`;

  const getRowsForTemplate = useCallback((template) => buildReportData({
    reportType: template.reportType,
    month,
    year,
    selectedDate,
    employees,
    attendance,
    endOfDayReports,
    salaryRecords,
  }), [month, year, selectedDate, employees, attendance, endOfDayReports, salaryRecords]);

  const exportTemplate = useCallback((template, rows) => {
    const columns = getColumns(template.reportType, template.columns);
    if (!rows.length) throw new Error("No report records are available for the selected period.");
    const period = template.reportType === "end-of-day" ? selectedDate : `${month}-${year}`;
    const safeName = template.name.toLowerCase().replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "");
    downloadCsv(rows, columns, `${safeName || template.reportType}-report-${period}.csv`);
  }, [month, year, selectedDate]);

  const handleReset = () => {
    setReportType("attendance");
    setMonth("12");
    setYear("2026");
    setSelectedDate(getTodayDate());
    setActiveTemplateId(null);
    setFeedback("");
  };

  const handleExport = () => {
    try {
      const exportName = templateIsActive ? activeTemplate : {
        name: REPORT_TITLES[reportType],
        reportType,
      };
      const filename = `${exportName.name.toLowerCase().replace(/[^\w-]+/g, "-")}-${reportPeriod}.csv`;
      if (!reportData.length) throw new Error("No report records are available for the selected period.");
      downloadCsv(reportData, currentColumns, filename);
      setFeedback("CSV export downloaded.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not export this report.");
    }
  };

  const handleReportTypeChange = (nextType) => {
    setReportType(nextType);
    setActiveTemplateId(null);
  };

  const handleSaveTemplate = (values) => {
    const existing = templateDraft.template;
    const savedTemplate = {
      ...existing,
      ...values,
      id: existing?.id || `REPORT-TEMPLATE-${Date.now()}`,
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setReportTemplates((current) => existing
      ? current.map((template) => template.id === existing.id ? savedTemplate : template)
      : [savedTemplate, ...current]);
    setReportType(savedTemplate.reportType);
    setActiveTemplateId(savedTemplate.id);
    setTemplateDraft(null);
    setFeedback(`Template "${savedTemplate.name}" saved.`);
  };

  const handleDeleteTemplate = (template) => {
    const linkedSchedules = scheduledExports.filter((schedule) => schedule.templateId === template.id);
    const warning = linkedSchedules.length
      ? `Delete "${template.name}" and its ${linkedSchedules.length} scheduled export${linkedSchedules.length === 1 ? "" : "s"}?`
      : `Delete "${template.name}"?`;
    if (!window.confirm(warning)) return;
    setReportTemplates((current) => current.filter((item) => item.id !== template.id));
    setScheduledExports((current) => current.filter((schedule) => schedule.templateId !== template.id));
    if (activeTemplateId === template.id) setActiveTemplateId(null);
    setFeedback(`Template "${template.name}" deleted.`);
  };

  const handleSaveSchedule = (values) => {
    const existing = scheduleDraft.schedule;
    const schedule = {
      ...existing,
      ...values,
      id: existing?.id || `REPORT-EXPORT-${Date.now()}`,
      enabled: existing?.enabled ?? true,
      lastRunAt: existing?.lastRunAt || null,
      lastError: "",
      nextRunAt: getNextRunAt(values),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setScheduledExports((current) => existing
      ? current.map((item) => item.id === existing.id ? schedule : item)
      : [schedule, ...current]);
    setScheduleDraft(null);
    setFeedback(`Scheduled export ${existing ? "updated" : "created"}.`);
  };

  const handleDeleteSchedule = (schedule) => {
    if (!window.confirm("Delete this scheduled export?")) return;
    setScheduledExports((current) => current.filter((item) => item.id !== schedule.id));
    setFeedback("Scheduled export deleted.");
  };

  const handleToggleSchedule = (schedule) => {
    const enabled = !schedule.enabled;
    setScheduledExports((current) => current.map((item) => item.id === schedule.id
      ? {
          ...item,
          enabled,
          nextRunAt: enabled ? getNextRunAt(item) : item.nextRunAt,
          lastError: "",
          updatedAt: new Date().toISOString(),
        }
      : item));
  };

  const handleRunSchedule = (schedule) => {
    const template = reportTemplates.find((item) => item.id === schedule.templateId);
    if (!template) {
      setFeedback("This scheduled export is missing its report template.");
      return;
    }
    const now = new Date();
    try {
      exportTemplate(template, getRowsForTemplate(template));
      setScheduledExports((current) => current.map((item) => item.id === schedule.id
        ? { ...item, lastRunAt: now.toISOString(), nextRunAt: getNextRunAt(item, now), lastError: "" }
        : item));
      setFeedback(`Export for "${template.name}" downloaded.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not export this report.";
      setScheduledExports((current) => current.map((item) => item.id === schedule.id
        ? { ...item, lastError: message }
        : item));
      setFeedback(message);
    }
  };

  useEffect(() => {
    const checkDueExports = () => {
      const now = new Date();
      scheduledExports.forEach((schedule) => {
        const runAt = Date.parse(schedule.nextRunAt);
        const runKey = `${schedule.id}:${schedule.nextRunAt}`;
        if (!schedule.enabled || !Number.isFinite(runAt) || runAt > now.getTime() || processedSchedules.current.has(runKey)) return;
        processedSchedules.current.add(runKey);
        const template = reportTemplates.find((item) => item.id === schedule.templateId);
        let lastError = "";
        if (!template) {
          lastError = "Scheduled report template was not found.";
        } else {
          try {
            exportTemplate(template, getRowsForTemplate(template));
          } catch (error) {
            lastError = error instanceof Error ? error.message : "Could not export this report.";
          }
        }
        if (lastError) console.error(`Scheduled export ${schedule.id} failed:`, lastError);
        setScheduledExports((current) => current.map((item) => item.id === schedule.id
          ? {
              ...item,
              lastRunAt: lastError ? item.lastRunAt : now.toISOString(),
              nextRunAt: getNextRunAt(item, now),
              lastError,
            }
          : item));
        setFeedback(lastError
          ? `Scheduled export failed: ${lastError}`
          : `Scheduled export for "${template.name}" downloaded.`);
      });
    };

    checkDueExports();
    const interval = window.setInterval(checkDueExports, 30_000);
    return () => window.clearInterval(interval);
  }, [scheduledExports, reportTemplates, getRowsForTemplate, exportTemplate, setScheduledExports]);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[var(--color-text-secondary)]">
              <FileSpreadsheet size={14} className="text-[var(--color-accent-dark)]" />
              WORKSPACE INSIGHTS
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Reports &amp; Analytics
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Review attendance, payroll and leave activity for your organization.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)]">
            <CalendarDays size={17} className="text-[var(--color-accent-dark)]" />
            {reportType === "end-of-day"
              ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </div>
        </div>
      </section>

      {/* Overview Cards */}
      {reportType !== "end-of-day" && <ReportStats summary={reportSummary} />}

      {/* Report Filters */}
      <ReportFilters
        reportType={reportType}
        setReportType={handleReportTypeChange}
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        onReset={handleReset}
      />

      <ReportAutomationPanel
        templates={reportTemplates}
        schedules={scheduledExports}
        activeTemplateId={activeTemplateId}
        onCreateTemplate={() => setTemplateDraft({
          template: null,
          reportType,
          columns: currentColumns.map((column) => column.key),
        })}
        onEditTemplate={(template) => setTemplateDraft({ template, reportType: template.reportType, columns: template.columns })}
        onDeleteTemplate={handleDeleteTemplate}
        onUseTemplate={(template) => {
          setReportType(template.reportType);
          setActiveTemplateId(template.id);
          setFeedback(`Template "${template.name}" applied.`);
        }}
        onCreateSchedule={(template) => setScheduleDraft({ schedule: null, defaultTemplateId: template?.id })}
        onEditSchedule={(schedule) => setScheduleDraft({ schedule, defaultTemplateId: schedule.templateId })}
        onDeleteSchedule={handleDeleteSchedule}
        onToggleSchedule={handleToggleSchedule}
        onRunSchedule={handleRunSchedule}
      />

      {feedback && (
        <p role={feedback.toLowerCase().includes("failed") || feedback.toLowerCase().includes("no report") ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-xs font-medium ${feedback.toLowerCase().includes("failed") || feedback.toLowerCase().includes("no report") ? "border-[var(--color-danger)]/25 bg-[var(--color-danger-bg)] text-[var(--color-danger)]" : "border-[var(--color-success)]/20 bg-[var(--color-success-bg)] text-[var(--color-success)]"}`}>
          {feedback}
        </p>
      )}

      {/* Report Table */}
      <ReportTable
        reportType={reportType}
        data={reportData}
        onExport={handleExport}
        columnsOverride={templateIsActive ? activeTemplate.columns : undefined}
        titleOverride={templateIsActive ? activeTemplate.name : undefined}
      />

      <EmployeeReportSection />

      {templateDraft && createPortal(
        <ReportTemplateModal
          template={templateDraft.template}
          defaultReportType={templateDraft.reportType}
          defaultColumns={templateDraft.columns}
          onClose={() => setTemplateDraft(null)}
          onSave={handleSaveTemplate}
        />,
        document.body,
      )}

      {scheduleDraft && createPortal(
        <ScheduledExportModal
          schedule={scheduleDraft.schedule}
          templates={reportTemplates}
          defaultTemplateId={scheduleDraft.defaultTemplateId}
          onClose={() => setScheduleDraft(null)}
          onSave={handleSaveSchedule}
        />,
        document.body,
      )}
    </div>
  );
};

export default Reports;
