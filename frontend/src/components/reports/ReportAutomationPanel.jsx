import {
  CalendarClock,
  Download,
  FileSpreadsheet,
  Pause,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { REPORT_COLUMNS, REPORT_TYPES } from "../../data/reportSchemas";

const fieldCount = (template) => {
  const fields = REPORT_COLUMNS[template.reportType] || [];
  const selectedColumns = Array.isArray(template.columns) ? template.columns : [];
  return selectedColumns.filter((key) => fields.some((field) => field.key === key)).length;
};

const frequencyLabel = (schedule) => {
  if (schedule.frequency === "weekly") {
    const weekday = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][schedule.dayOfWeek] || "Monday";
    return `Weekly · ${weekday} at ${schedule.time}`;
  }
  if (schedule.frequency === "monthly") return `Monthly · day ${schedule.dayOfMonth} at ${schedule.time}`;
  return `Daily · ${schedule.time}`;
};

const formatDateTime = (value) => value
  ? new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
  : "Not run yet";

function ReportAutomationPanel({
  templates,
  schedules,
  activeTemplateId,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onUseTemplate,
  onCreateSchedule,
  onEditSchedule,
  onDeleteSchedule,
  onToggleSchedule,
  onRunSchedule,
}) {
  const templateNames = new Map(templates.map((template) => [template.id, template.name]));

  return (
    <section className="grid gap-5 xl:grid-cols-2">
      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><FileSpreadsheet size={18} /></span>
            <div>
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">Custom report templates</h2>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Save reusable report types and column selections.</p>
            </div>
          </div>
          <button type="button" onClick={onCreateTemplate} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-primary-hover)]">
            <Plus size={15} /> New template
          </button>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {templates.length ? templates.map((template) => {
            const typeLabel = REPORT_TYPES.find((type) => type.value === template.reportType)?.label || "Report";
            const active = activeTemplateId === template.id;
            return (
              <article key={template.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">{template.name}</p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{typeLabel} · {fieldCount(template)} columns</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => onUseTemplate(template)} className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${active ? "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]" : "border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"}`}>
                    {active ? "Applied" : "Use"}
                  </button>
                  <button type="button" onClick={() => onCreateSchedule(template)} aria-label={`Schedule export for ${template.name}`} title="Schedule export" className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-accent-light)]"><CalendarClock size={15} /></button>
                  <button type="button" onClick={() => onEditTemplate(template)} aria-label={`Edit ${template.name}`} title="Edit template" className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"><Pencil size={15} /></button>
                  <button type="button" onClick={() => onDeleteTemplate(template)} aria-label={`Delete ${template.name}`} title="Delete template" className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"><Trash2 size={15} /></button>
                </div>
              </article>
            );
          }) : (
            <p className="px-5 py-8 text-center text-xs text-[var(--color-text-muted)]">No custom templates yet. Create one to save a report layout.</p>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><CalendarClock size={18} /></span>
            <div>
              <h2 className="text-sm font-bold text-[var(--color-text-primary)]">Scheduled exports</h2>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Manage recurring CSV downloads.</p>
            </div>
          </div>
          <button type="button" onClick={() => onCreateSchedule(null)} disabled={!templates.length} className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50">
            <Plus size={15} /> Schedule export
          </button>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {schedules.length ? schedules.map((schedule) => (
            <article key={schedule.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">{templateNames.get(schedule.templateId) || "Missing template"}</p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{frequencyLabel(schedule)} · {schedule.enabled ? "Active" : "Paused"}</p>
                </div>
                <p className="text-right text-[10px] leading-4 text-[var(--color-text-muted)]">
                  Next: {formatDateTime(schedule.nextRunAt)}
                  <br />
                  Last: {formatDateTime(schedule.lastRunAt)}
                </p>
              </div>
              {schedule.lastError && <p role="status" className="text-xs text-[var(--color-danger)]">Last export failed: {schedule.lastError}</p>}
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => onRunSchedule(schedule)} disabled={!templateNames.has(schedule.templateId)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-light)] px-3 py-2 text-[11px] font-semibold text-[var(--color-accent-dark)] hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50">
                  <Download size={14} /> Run now
                </button>
                <button type="button" onClick={() => onToggleSchedule(schedule)} aria-label={`${schedule.enabled ? "Pause" : "Resume"} scheduled export`} title={schedule.enabled ? "Pause" : "Resume"} className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]">
                  {schedule.enabled ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <button type="button" onClick={() => onEditSchedule(schedule)} aria-label="Edit scheduled export" title="Edit schedule" className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"><Pencil size={15} /></button>
                <button type="button" onClick={() => onDeleteSchedule(schedule)} aria-label="Delete scheduled export" title="Delete schedule" className="rounded-lg border border-[var(--color-border)] p-2 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]"><Trash2 size={15} /></button>
              </div>
            </article>
          )) : (
            <p className="px-5 py-8 text-center text-xs text-[var(--color-text-muted)]">No exports scheduled yet. Save a report template, then schedule it.</p>
          )}
        </div>
        <p className="border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 px-5 py-3 text-[10px] leading-4 text-[var(--color-text-muted)]">
          Exports use the current report-period filters. Automatic downloads run while Reports is open; unattended exports require a backend scheduler.
        </p>
      </div>
    </section>
  );
}

export default ReportAutomationPanel;
