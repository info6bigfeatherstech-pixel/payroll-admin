import { useState } from "react";
import { AlertCircle, FileSpreadsheet } from "lucide-react";
import ReportFormModal, { reportInputClass, reportLabelClass } from "./ReportFormModal";
import { REPORT_COLUMNS, REPORT_TYPES } from "../../data/reportSchemas";

function ReportTemplateModal({ template, defaultReportType, defaultColumns, onClose, onSave }) {
  const [name, setName] = useState(template?.name || "");
  const [reportType, setReportType] = useState(template?.reportType || defaultReportType);
  const [selectedColumns, setSelectedColumns] = useState(
    template?.columns?.length ? template.columns : defaultColumns,
  );
  const [error, setError] = useState("");
  const columns = REPORT_COLUMNS[reportType] || REPORT_COLUMNS.attendance;

  const handleTypeChange = (event) => {
    const nextType = event.target.value;
    setReportType(nextType);
    setSelectedColumns((REPORT_COLUMNS[nextType] || REPORT_COLUMNS.attendance).map((column) => column.key));
  };

  const toggleColumn = (key) => {
    setSelectedColumns((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError("Enter a template name.");
      return;
    }
    if (!selectedColumns.length) {
      setError("Select at least one report field.");
      return;
    }
    onSave({ name: name.trim(), reportType, columns: selectedColumns });
  };

  return (
    <ReportFormModal
      title={template ? "Edit Report Template" : "Create Report Template"}
      description="Save a report type and the columns you want to include."
      icon={FileSpreadsheet}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel={template ? "Save Changes" : "Create Template"}
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={reportLabelClass}>
        Template name
        <input
          required
          maxLength={80}
          value={name}
          onChange={(event) => { setName(event.target.value); setError(""); }}
          placeholder="e.g. Monthly attendance summary"
          className={reportInputClass}
        />
      </label>
      <label className={reportLabelClass}>
        Report type
        <select value={reportType} onChange={handleTypeChange} className={reportInputClass}>
          {REPORT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
        </select>
      </label>
      <fieldset>
        <legend className={`${reportLabelClass} mb-2`}>Columns to include</legend>
        <div className="grid max-h-64 gap-2 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3 sm:grid-cols-2">
          {columns.map((column) => (
            <label key={column.key} className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]">
              <input
                type="checkbox"
                checked={selectedColumns.includes(column.key)}
                onChange={() => { toggleColumn(column.key); setError(""); }}
                className="h-4 w-4 accent-[var(--color-accent-dark)]"
              />
              {column.label}
            </label>
          ))}
        </div>
      </fieldset>
    </ReportFormModal>
  );
}

export default ReportTemplateModal;
