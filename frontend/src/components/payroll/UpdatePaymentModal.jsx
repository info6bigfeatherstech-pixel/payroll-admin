import { useState } from "react";
import { AlertCircle, Banknote, CalendarDays } from "lucide-react";
import PayrollFormModal, { payrollInputClass, payrollLabelClass } from "./PayrollFormModal";

function UpdatePaymentModal({ record, onClose, onSave }) {
  const [status, setStatus] = useState(record.status || "Pending");
  const [paymentDate, setPaymentDate] = useState(record.paymentDate || "");
  const [paymentMethod, setPaymentMethod] = useState(record.paymentMethod || "");
  const [paymentReference, setPaymentReference] = useState(record.paymentReference || "");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (status === "Paid" && !paymentDate) {
      setError("Enter the payment date before marking this salary as paid.");
      return;
    }
    if (status === "Paid" && !paymentMethod) {
      setError("Select the payment method before marking this salary as paid.");
      return;
    }
    onSave({
      status,
      paymentDate: status === "Paid" ? paymentDate : null,
      paymentMethod: status === "Paid" ? paymentMethod : "",
      paymentReference: status === "Paid" ? paymentReference.trim() : "",
    });
  };

  return (
    <PayrollFormModal
      title="Update Payment Record"
      description={`${record.name || record.employeeName} · ${record.employeeId}`}
      icon={Banknote}
      onClose={onClose}
      onSubmit={handleSubmit}
      submitLabel="Save Payment"
    >
      {error && <p role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</p>}
      <label className={payrollLabelClass}>
        Payment status
        <select value={status} onChange={(event) => { setStatus(event.target.value); setError(""); }} className={payrollInputClass}>
          {["Pending", "Processing", "Paid", "On Hold"].map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      {status === "Paid" && (
        <div className="space-y-4">
          <label className={payrollLabelClass}>
            Payment date
            <span className="relative mt-1.5 block">
              <CalendarDays size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input required type="date" value={paymentDate} onChange={(event) => setPaymentDate(event.target.value)} className={`${payrollInputClass} pl-10`} />
            </span>
          </label>
          <label className={payrollLabelClass}>
            Payment method
            <select required value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className={payrollInputClass}>
              <option value="">Select payment method</option>
              {["Bank Transfer", "UPI", "Cheque", "Cash"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className={payrollLabelClass}>
            Transaction/reference number (optional)
            <input maxLength={80} value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} className={payrollInputClass} />
          </label>
        </div>
      )}
    </PayrollFormModal>
  );
}

export default UpdatePaymentModal;
