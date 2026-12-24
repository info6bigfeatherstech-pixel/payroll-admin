import { useState } from "react";
import { AlertCircle, Calculator, UserRound } from "lucide-react";
import PayrollFormModal, { payrollInputClass, payrollLabelClass } from "./PayrollFormModal";

function EditDraftSalaryModal({ record, onClose, onSave }) {
  const [values, setValues] = useState({
    basicSalary: String(record.basicSalary ?? 0),
    hra: String(record.hra ?? 0),
    allowances: String(record.allowances ?? 0),
    deductions: String(record.deductions ?? 0),
  });
  const [error, setError] = useState("");
  const numeric = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
  const grossSalary = numeric.basicSalary + numeric.hra + numeric.allowances;
  const netSalary = grossSalary - numeric.deductions;
  const setValue = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    const amounts = [numeric.basicSalary, numeric.hra, numeric.allowances, numeric.deductions];
    if (amounts.some((amount) => !Number.isFinite(amount) || amount < 0)) {
      setError("Salary amounts must be valid non-negative numbers.");
      return;
    }
    if (numeric.deductions > grossSalary) {
      setError("Deductions cannot be greater than gross salary.");
      return;
    }
    onSave({
      ...record,
      ...numeric,
      netSalary,
    });
  };

  const fields = [
    ["basicSalary", "Basic salary"],
    ["hra", "HRA"],
    ["allowances", "Other allowances"],
    ["deductions", "Deductions"],
  ];

  return (
    <PayrollFormModal
      title="Edit Draft Salary"
      description={`${record.name} · ${record.employeeId}`}
      icon={UserRound}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Save Salary"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([key, label]) => (
          <label key={key} className={payrollLabelClass}>
            {label}
            <input required type="number" min="0" step="1" value={values[key]} onChange={(event) => setValue(key, event.target.value)} className={payrollInputClass} />
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-bg)] px-4 py-3">
        <span className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]"><Calculator size={15} />Calculated net salary</span>
        <span className="text-sm font-bold text-[var(--color-success)]">₹{(Number.isFinite(netSalary) ? netSalary : 0).toLocaleString("en-IN")}</span>
      </div>
    </PayrollFormModal>
  );
}

export default EditDraftSalaryModal;
