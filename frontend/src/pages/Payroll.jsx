import { useId, useState } from "react";
import { createPortal } from "react-dom";

import {
  CalendarDays,
  Download,
  Calculator,
  CheckCircle,
  Wallet,
  ReceiptText,
  History,
  ArrowUpRight,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import { payrollData } from "../data/payrollData";

import PayrollStats from "../components/payroll/PayrollStats";
import PayrollTable from "../components/payroll/PayrollTable";
import SalaryDetailsModal from "../components/payroll/SalaryDetailsModal";

import SalaryRecordStats from "../components/payroll/SalaryRecordStats";
import SalaryRecordFilters from "../components/payroll/SalaryRecordFilters";
import SalaryRecordTable from "../components/payroll/SalaryRecordTable";
import CreatePayrollRunModal from "../components/payroll/CreatePayrollRunModal";
import EditDraftSalaryModal from "../components/payroll/EditDraftSalaryModal";
import UpdatePaymentModal from "../components/payroll/UpdatePaymentModal";
import ApprovePayrollRunModal from "../components/payroll/ApprovePayrollRunModal";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

const monthNames = {
  "01": "January",
  "02": "February",
  "03": "March",
  "04": "April",
  "05": "May",
  "06": "June",
  "07": "July",
  "08": "August",
  "09": "September",
  10: "October",
  11: "November",
  12: "December",
};

const upsertByEmployeePeriod = (records, record) => [
  record,
  ...records.filter((item) => !(item.employeeId === record.employeeId && item.period === record.period)),
];

const upsertSalaryHistoryRecord = (records, record) => [
  { ...record, id: records.find((item) => item.employeeId === record.employeeId && item.month === record.month && Number(item.year) === Number(record.year))?.id || record.id },
  ...records.filter((item) => !(item.employeeId === record.employeeId && item.month === record.month && Number(item.year) === Number(record.year))),
];

const toSalaryHistoryRecord = (record) => ({
  id: `${record.employeeId}-${record.period}`,
  period: record.period,
  employeeId: record.employeeId,
  employeeName: record.name || record.employeeName,
  department: record.department,
  month: record.month,
  year: Number(record.year),
  basicSalary: Number(record.basicSalary || 0),
  hra: Number(record.hra || 0),
  allowances: Number(record.allowances || 0),
  deductions: Number(record.deductions || 0),
  netSalary: Number(record.netSalary || 0),
  status: record.status,
  paymentDate: record.paymentDate || null,
  paymentMethod: record.paymentMethod || "",
  paymentReference: record.paymentReference || "",
});

function Payroll() {
  const {
    employees,
    payrollRuns,
    setPayrollRuns,
    payrollRecords,
    setPayrollRecords,
    salaryRecords,
    setSalaryRecords,
    role,
  } = useWorkspace();
  const canProcess = hasPermission(role, PERMISSIONS.PAYROLL_PROCESS);
  const runIdPrefix = useId().replace(/:/g, "");
  const [selectedMonth, setSelectedMonth] = useState("2026-12");
  const [salaryMonth, setSalaryMonth] = useState("12");
  const [salaryYear, setSalaryYear] = useState("2026");
  const [showCreateRun, setShowCreateRun] = useState(false);
  const [editingSalary, setEditingSalary] = useState(null);
  const [editingPayment, setEditingPayment] = useState(null);
  const [selectedSalaryRecord, setSelectedSalaryRecord] = useState(null);
  const [showApproval, setShowApproval] = useState(false);

  const selectedRun = payrollRuns.find((run) => run.period === selectedMonth);
  const records = selectedRun
    ? selectedRun.items
    : payrollRecords.filter((record) => record.period === selectedMonth);
  const existingPeriods = payrollRuns.map((run) => run.period);
  const activeEmployees = employees.filter((employee) => employee.status === "Active");
  const filteredSalaryRecords = salaryRecords.filter((record) => {
    return (
      record.month === monthNames[salaryMonth] &&
      String(record.year) === salaryYear
    );
  });

  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const paidCount = records.filter(
    (record) => record.status === "Paid"
  ).length;

  const pendingCount = records.filter(
    (record) => record.status !== "Paid"
  ).length;

  const paidPercentage = records.length
    ? Math.round((paidCount / records.length) * 100)
    : 0;

  const handleCreateRun = (period) => {
    const [year, month] = period.split("-");
    const runId = `RUN-${period}-${runIdPrefix}`;
    const runItems = activeEmployees.map((employee) => {
      const previousRecords = payrollRecords
        .filter((record) => record.employeeId === employee.employeeId)
        .sort((left, right) => String(right.period || "").localeCompare(String(left.period || "")));
      const template = previousRecords[0] || payrollData.find((record) => record.employeeId === employee.employeeId);
      const basicSalary = Number(template?.basicSalary ?? employee.salary ?? 0);
      const hra = Number(template?.hra || 0);
      const allowances = Number(template?.allowances || 0);
      const deductions = Number(template?.deductions || 0);

      return {
        id: `${runId}-${employee.employeeId}`,
        runId,
        period,
        month: monthNames[month],
        year: Number(year),
        employeeId: employee.employeeId,
        name: employee.name,
        department: employee.department || "",
        basicSalary,
        hra,
        allowances,
        deductions,
        netSalary: basicSalary + hra + allowances - deductions,
        workingDays: 26,
        paidDays: 26,
        status: "Draft",
        paymentDate: null,
        paymentMethod: "",
        paymentReference: "",
      };
    });

    const run = {
      id: runId,
      period,
      month: monthNames[month],
      year: Number(year),
      status: "Draft",
      createdAt: new Date().toISOString(),
      items: runItems,
    };
    setPayrollRuns((current) => [run, ...current]);
    setSelectedMonth(period);
    setSalaryMonth(month);
    setSalaryYear(year);
    setShowCreateRun(false);
  };

  const handleSaveDraftSalary = (updatedRecord) => {
    if (!selectedRun || selectedRun.status !== "Draft") return;
    setPayrollRuns((current) => current.map((run) => run.id === selectedRun.id
      ? { ...run, items: run.items.map((item) => item.id === updatedRecord.id ? updatedRecord : item) }
      : run));
    setEditingSalary(null);
  };

  const handleApproveRun = () => {
    if (!selectedRun || selectedRun.status !== "Draft" || !selectedRun.items.length) return;
    const approvedAt = new Date().toISOString();
    const approvedItems = selectedRun.items.map((item) => ({ ...item, status: "Pending", approvedAt }));
    setPayrollRuns((current) => current.map((run) => run.id === selectedRun.id
      ? { ...run, status: "Approved", approvedAt, items: approvedItems }
      : run));
    setPayrollRecords((current) => approvedItems.reduce(upsertByEmployeePeriod, current));
    setSalaryRecords((current) => approvedItems.reduce(
      (next, item) => upsertSalaryHistoryRecord(next, toSalaryHistoryRecord(item)),
      current,
    ));
    setShowApproval(false);
  };

  const handleSavePayment = (payment) => {
    if (selectedRun && selectedRun.status !== "Approved") return;
    const updatedRecord = { ...editingPayment, ...payment };
    if (selectedRun) {
      setPayrollRuns((current) => current.map((run) => run.id === selectedRun.id
        ? { ...run, items: run.items.map((item) => item.id === updatedRecord.id ? updatedRecord : item) }
        : run));
    }
    setPayrollRecords((current) => upsertByEmployeePeriod(current, updatedRecord));
    setSalaryRecords((current) => upsertSalaryHistoryRecord(current, toSalaryHistoryRecord(updatedRecord)));
    setEditingPayment(null);
  };

  const handleExport = () => {
    const headers = [
      "Employee ID",
      "Name",
      "Department",
      "Basic Salary",
      "HRA",
      "Allowances",
      "Deductions",
      "Net Salary",
      "Status",
    ];

    const rows = records.map((item) => [
      item.employeeId,
      item.name,
      item.department,
      item.basicSalary,
      item.hra,
      item.allowances,
      item.deductions,
      item.netSalary,
      item.status,
      item.paymentDate || "",
      item.paymentMethod || "",
      item.paymentReference || "",
    ]);

    const csv = [[...headers, "Payment Date", "Payment Method", "Payment Reference"], ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `payroll-${selectedMonth}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">

        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />

        <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5">
              <Wallet size={15} className="text-primary" />

              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Finance Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Payroll Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage employee salaries, monitor payment status, and
              maintain monthly payroll records from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {canProcess && (
              <button
                type="button"
                onClick={() => setShowCreateRun(true)}
                disabled={Boolean(selectedRun)}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Calculator size={17} />
                {selectedRun ? "Run Already Created" : "Generate Payroll"}
              </button>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={!records.length}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={16} />
              Export Payroll
            </button>

          </div>

        </div>
      </section>

      {/* Monthly Payroll Overview */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary">
            <CalendarDays size={21} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Monthly Payroll Overview
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Select the payroll period.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2">
          <CalendarDays size={17} className="text-primary" />

          <div>
            <label
              htmlFor="payroll-month"
              className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
            >
              Payroll Month
            </label>

            <input
              id="payroll-month"
              type="month"
              value={selectedMonth}
              onChange={(event) => {
                const [year, month] = event.target.value.split("-");
                setSelectedMonth(event.target.value);
                setSalaryMonth(month);
                setSalaryYear(year);
              }}
              className="mt-0.5 bg-transparent text-sm font-semibold text-slate-700 outline-none"
            />
          </div>
        </div>

      </section>

      {/* Current Payroll Run */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${selectedRun?.status === "Approved" ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"}`}>
            {selectedRun?.status === "Approved" ? <ShieldCheck size={20} /> : <Clock3 size={20} />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
              {selectedRun ? `${selectedRun.month} ${selectedRun.year} Payroll Run` : "No Payroll Run for This Period"}
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {selectedRun
                ? `${selectedRun.items.length} employees · ${selectedRun.status}${selectedRun.approvedAt ? ` · Approved ${new Date(selectedRun.approvedAt).toLocaleDateString("en-IN")}` : ""}`
                : `Create a draft run for ${monthNames[selectedMonth.slice(5, 7)]} ${selectedMonth.slice(0, 4)} to edit salaries and approve payments.`}
            </p>
          </div>
        </div>
        {canProcess && selectedRun?.status === "Draft" && (
          <button
            type="button"
            onClick={() => setShowApproval(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-sm hover:bg-[var(--color-primary-hover)]"
          >
            <ShieldCheck size={16} />
            Approve Payroll Run
          </button>
        )}
      </section>

      {/* Payroll Statistics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Payroll Summary
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Overview of employee salary and payment information.
          </p>
        </div>

        <PayrollStats records={records} />
      </section>

      {/* Payment Progress */}
      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle size={21} />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-800">
                Payroll Payment Progress
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Employee salary payment completion
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700 sm:self-auto">
            <CheckCircle size={16} />
            {paidPercentage}% Paid
          </div>

        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Payment Completion
            </span>

            <span className="text-sm font-bold text-slate-700">
              {paidCount} / {records.length}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-500"
              style={{ width: `${paidPercentage}%` }}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3">
            <div className="flex items-center gap-2">
              <CheckCircle size={15} className="text-emerald-600" />

              <span className="text-xs font-semibold text-slate-500">
                Paid Salaries
              </span>
            </div>

            <p className="mt-2 text-xl font-bold text-emerald-700">
              {paidCount}
            </p>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="text-amber-600" />

              <span className="text-xs font-semibold text-slate-500">
                Unpaid Salaries
              </span>
            </div>

            <p className="mt-2 text-xl font-bold text-amber-700">
              {pendingCount}
            </p>
          </div>

        </div>
      </section>

      {/* Payroll Records */}
      <section className="space-y-4">

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Employee Payroll Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review employee salaries and manage payment status.
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            <ReceiptText size={15} />
            Salary Details
            <ArrowUpRight size={14} />
          </div>

        </div>

        <PayrollTable
          records={records}
          onView={setSelectedEmployee}
          onEditSalary={setEditingSalary}
          onEditPayment={setEditingPayment}
          canEditDraft={canProcess && selectedRun?.status === "Draft"}
          canUpdatePayments={canProcess && (!selectedRun || selectedRun.status === "Approved")}
        />

      </section>

      {/* Salary Details Modal */}
      {selectedEmployee && (
        createPortal(<SalaryDetailsModal
          employee={
            records.find((record) => record.id === selectedEmployee.id) ||
            selectedEmployee
          }
          onClose={() => setSelectedEmployee(null)}
        />, document.body)
      )}

      {selectedSalaryRecord && createPortal(
        <SalaryDetailsModal
          employee={selectedSalaryRecord}
          onClose={() => setSelectedSalaryRecord(null)}
        />,
        document.body,
      )}

      {showCreateRun && createPortal(
        <CreatePayrollRunModal
          selectedPeriod={selectedMonth}
          existingPeriods={existingPeriods}
          employeeCount={activeEmployees.length}
          estimatedTotal={activeEmployees.reduce((total, employee) => {
            const prior = payrollRecords.find((record) => record.employeeId === employee.employeeId) || payrollData.find((record) => record.employeeId === employee.employeeId);
            return total + Number(prior?.netSalary ?? employee.salary ?? 0);
          }, 0)}
          onClose={() => setShowCreateRun(false)}
          onCreate={handleCreateRun}
        />,
        document.body,
      )}

      {editingSalary && createPortal(
        <EditDraftSalaryModal
          record={editingSalary}
          onClose={() => setEditingSalary(null)}
          onSave={handleSaveDraftSalary}
        />,
        document.body,
      )}

      {editingPayment && createPortal(
        <UpdatePaymentModal
          record={editingPayment}
          onClose={() => setEditingPayment(null)}
          onSave={handleSavePayment}
        />,
        document.body,
      )}

      {showApproval && selectedRun && createPortal(
        <ApprovePayrollRunModal
          run={selectedRun}
          onClose={() => setShowApproval(false)}
          onApprove={handleApproveRun}
        />,
        document.body,
      )}

      {/* Monthly Salary Records */}
      <section className="space-y-6 border-t border-slate-200 pt-8">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <History size={21} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Month-wise Salary Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View employee salary history and monthly payment details.
            </p>
          </div>
        </div>

        <SalaryRecordFilters
          selectedMonth={salaryMonth}
          setSelectedMonth={setSalaryMonth}
          selectedYear={salaryYear}
          setSelectedYear={setSalaryYear}
        />

        <SalaryRecordStats records={filteredSalaryRecords} />

        <SalaryRecordTable records={filteredSalaryRecords} onView={setSelectedSalaryRecord} />
      </section>

    </div>
  );
}

export default Payroll;
