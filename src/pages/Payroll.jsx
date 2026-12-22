import { useState } from "react";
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
} from "lucide-react";

import { payrollData } from "../data/payrollData";

import PayrollStats from "../components/payroll/PayrollStats";
import PayrollTable from "../components/payroll/PayrollTable";
import SalaryDetailsModal from "../components/payroll/SalaryDetailsModal";

import { salaryRecords } from "../data/salaryRecordData";

import SalaryRecordStats from "../components/payroll/SalaryRecordStats";
import SalaryRecordFilters from "../components/payroll/SalaryRecordFilters";
import SalaryRecordTable from "../components/payroll/SalaryRecordTable";

function Payroll() {
  const [records, setRecords] = useState(payrollData);

  const [selectedMonth, setSelectedMonth] = useState("2026-12");

  const [salaryMonth, setSalaryMonth] = useState("12");
  const [salaryYear, setSalaryYear] = useState("2026");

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
    (record) => record.status === "Pending"
  ).length;

  const paidPercentage = records.length
    ? Math.round((paidCount / records.length) * 100)
    : 0;

  const handleMarkPaid = (employee) => {
    const confirmed = window.confirm(
      `Mark salary of ${employee.name} as paid?`
    );

    if (!confirmed) return;

    setRecords((prev) =>
      prev.map((record) =>
        record.id === employee.id
          ? {
              ...record,
              status: "Paid",
              paymentDate: new Date().toISOString().slice(0, 10),
            }
          : record
      )
    );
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
    ]);

    const csv = [headers, ...rows]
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

            <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Download size={16} />
              Export Payroll
            </button>

            <button
              onClick={() =>
                alert(
                  "Payroll calculation will be implemented in the next phase."
                )
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
            >
              <Calculator size={17} />
              Generate Payroll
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
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="mt-0.5 bg-transparent text-sm font-semibold text-slate-700 outline-none"
            />
          </div>
        </div>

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
                Pending Salaries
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
          onMarkPaid={handleMarkPaid}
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

        <SalaryRecordTable records={filteredSalaryRecords} />

      </section>

    </div>
  );
}

export default Payroll;
