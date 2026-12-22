import { useMemo, useState } from "react";
import { Download, ReceiptText, Wallet } from "lucide-react";
import { salaryRecords } from "../../data/salaryRecordData";

const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const currency = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
}

export default function EmployeePayslips({ employee }) {
  const records = useMemo(() => salaryRecords.filter((record) => record.employeeId === employee.employeeId).sort((a, b) => b.year - a.year || monthNames.indexOf(b.month) - monthNames.indexOf(a.month)), [employee.employeeId]);
  const [selectedId, setSelectedId] = useState(records[0]?.id ?? "");
  const selected = records.find((record) => String(record.id) === String(selectedId)) || records[0];

  const printPayslip = () => {
    if (!selected) return;
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;
    const rows = [
      ["Basic salary", currency(selected.basicSalary)],
      ["Allowances", currency(selected.allowances)],
      ["Deductions", `−${currency(selected.deductions)}`],
      ["Net salary", currency(selected.netSalary)],
    ].map(([label, value]) => `<tr><th>${safeText(label)}</th><td>${safeText(value)}</td></tr>`).join("");
    printWindow.document.write(`<!doctype html><html><head><title>Payslip - ${safeText(selected.month)} ${safeText(selected.year)}</title><style>body{font:15px Arial,sans-serif;color:#172033;margin:48px auto;max-width:720px}header{border-bottom:3px solid #193b70;padding-bottom:20px;margin-bottom:28px}h1{margin:0 0 8px;font-size:26px}p{color:#596579}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{padding:15px;border-bottom:1px solid #dfe5ed;text-align:left}td{text-align:right;font-weight:600}tr:last-child{font-size:18px;background:#f1f6fc}small{color:#596579}</style></head><body><header><h1>Employee Payslip</h1><p>${safeText(selected.month)} ${safeText(selected.year)} · ${safeText(selected.status)}</p></header><p><strong>${safeText(employee.name)}</strong><br/>Employee ID: ${safeText(employee.employeeId)}<br/>Department: ${safeText(employee.department)}</p><table>${rows}</table><p>Payment date: ${safeText(selected.paymentDate || "Not paid yet")}</p><small>Generated from the employee payroll workspace.</small></body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><ReceiptText size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">My payslips</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Your personal salary records</p></div></div>
      {records.length > 0 && <div className="flex flex-wrap items-center gap-2"><select value={selected?.id ?? ""} onChange={(event) => setSelectedId(event.target.value)} aria-label="Select payslip month" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)]">{records.map((record) => <option key={record.id} value={record.id}>{record.month} {record.year}</option>)}</select><button type="button" onClick={printPayslip} className="flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3.5 py-2.5 text-xs font-bold text-white"><Download size={14} />Print / Save PDF</button></div>}
    </div>
    {selected ? <div className="mt-3 grid items-start gap-2.5 lg:grid-cols-[1fr_auto]">
      <div className="grid self-start gap-2 sm:grid-cols-3">{[["Basic salary", selected.basicSalary], ["Allowances", selected.allowances], ["Deductions", selected.deductions]].map(([label, value]) => <div key={label} className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-2"><p className="text-[10px] text-[var(--color-text-muted)]">{label}</p><p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--color-text-primary)]">{currency(value)}</p></div>)}</div>
      <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-[var(--color-accent-light)] px-3 py-2.5 sm:px-4 lg:min-w-48 lg:flex-col lg:items-start lg:justify-center"><span className="flex shrink-0 items-center gap-1.5 text-[10px] font-semibold text-[var(--color-accent-dark)]"><Wallet size={13} />Net salary</span><span className="min-w-0 whitespace-nowrap text-base font-bold tabular-nums text-[var(--color-text-primary)] sm:text-lg lg:text-xl">{currency(selected.netSalary)}</span><span className="shrink-0 rounded-full bg-[var(--color-surface)] px-2 py-1 text-[10px] font-bold text-[var(--color-text-secondary)]">{selected.status}{selected.paymentDate ? ` · Paid ${selected.paymentDate}` : ""}</span></div>
    </div> : <p className="mt-4 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">No payslips are available for your account yet.</p>}
  </section>;
}
