import { useState } from "react";
import { AlertCircle, CalendarClock } from "lucide-react";
import ReportFormModal, { reportInputClass, reportLabelClass } from "./ReportFormModal";

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function ScheduledExportModal({ schedule, templates, defaultTemplateId, onClose, onSave }) {
  const today = new Date();
  const [templateId, setTemplateId] = useState(schedule?.templateId || defaultTemplateId || templates[0]?.id || "");
  const [frequency, setFrequency] = useState(schedule?.frequency || "weekly");
  const [time, setTime] = useState(schedule?.time || "09:00");
  const [dayOfWeek, setDayOfWeek] = useState(String(schedule?.dayOfWeek ?? today.getDay()));
  const [dayOfMonth, setDayOfMonth] = useState(String(schedule?.dayOfMonth ?? Math.min(today.getDate(), 28)));
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!templates.some((template) => template.id === templateId)) {
      setError("Select a report template for this schedule.");
      return;
    }
    onSave({
      templateId,
      frequency,
      time,
      dayOfWeek: Number(dayOfWeek),
      dayOfMonth: Number(dayOfMonth),
    });
  };

  return (
    <ReportFormModal
      title={schedule ? "Edit Scheduled Export" : "Schedule Report Export"}
      description="Choose a saved template and recurring export time."
      icon={CalendarClock}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={schedule ? "Save Schedule" : "Create Schedule"}
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={reportLabelClass}>
        Report template
        <select required value={templateId} onChange={(event) => setTemplateId(event.target.value)} className={reportInputClass}>
          <option value="" disabled>Select a template</option>
          {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={reportLabelClass}>
          Frequency
          <select value={frequency} onChange={(event) => setFrequency(event.target.value)} className={reportInputClass}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
        <label className={reportLabelClass}>
          Export time
          <input required type="time" value={time} onChange={(event) => setTime(event.target.value)} className={reportInputClass} />
        </label>
      </div>
      {frequency === "weekly" && (
        <label className={reportLabelClass}>
          Day of week
          <select value={dayOfWeek} onChange={(event) => setDayOfWeek(event.target.value)} className={reportInputClass}>
            {weekdays.map((weekday, index) => <option key={weekday} value={index}>{weekday}</option>)}
          </select>
        </label>
      )}
      {frequency === "monthly" && (
        <label className={reportLabelClass}>
          Day of month
          <select value={dayOfMonth} onChange={(event) => setDayOfMonth(event.target.value)} className={reportInputClass}>
            {Array.from({ length: 28 }, (_, index) => index + 1).map((day) => <option key={day} value={day}>{day}</option>)}
          </select>
        </label>
      )}
      <p className="text-xs leading-5 text-[var(--color-text-muted)]">
        Automatic CSV downloads run while the Reports page is open. A server scheduler is needed for background exports when the app is closed.
      </p>
    </ReportFormModal>
  );
}

export default ScheduledExportModal;
