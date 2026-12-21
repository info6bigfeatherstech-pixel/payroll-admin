import { useState } from "react";

import { CalendarDays, Download, Calculator, CheckCircle } from "lucide-react";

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

  const handleMarkPaid = (employee) => {
    const confirmed = window.confirm(
      `Mark salary of ${employee.name} as paid?`,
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
          : record,
      ),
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
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Payroll Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage employee salaries and monthly payroll payments.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <Download size={17} />
            Export Payroll
          </button>

          <button
            onClick={() =>
              alert(
                "Payroll calculation will be implemented in the next phase.",
              )
            }
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Calculator size={17} />
            Generate Payroll
          </button>
        </div>
      </div>

      {/* Month Selector */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-card sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Monthly Payroll Overview
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Select the payroll month.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <CalendarDays size={18} className="text-primary" />

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Statistics */}
      <PayrollStats records={records} />

      {/* Payment Progress */}
      <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Payroll Payment Progress
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Employee salary payment completion
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
            <CheckCircle size={17} />
            {records.length
              ? Math.round(
                  (records.filter((r) => r.status === "Paid").length /
                    records.length) *
                    100,
                )
              : 0}
            % Paid
          </div>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-green-500 transition-all duration-500"
            style={{
              width: `${
                records.length
                  ? (records.filter((r) => r.status === "Paid").length /
                      records.length) *
                    100
                  : 0
              }%`,
            }}
          />
        </div>

        <div className="mt-3 flex justify-between text-xs text-slate-500">
          <span>{records.filter((r) => r.status === "Paid").length} Paid</span>

          <span>
            {records.filter((r) => r.status === "Pending").length} Pending
          </span>
        </div>
      </div>

      {/* Payroll Table */}
      <PayrollTable
        records={records}
        onView={setSelectedEmployee}
        onMarkPaid={handleMarkPaid}
      />

      {/* Salary Details Modal */}
      {selectedEmployee && (
        <SalaryDetailsModal
          employee={
            records.find((record) => record.id === selectedEmployee.id) ||
            selectedEmployee
          }
          onClose={() => setSelectedEmployee(null)}
        />
      )}

      {/* Monthly Salary Records */}
      <div className="space-y-6 pt-8 border-t border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Month-wise Salary Records
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View employee salary history and payment details for each month.
          </p>
        </div>

        <SalaryRecordFilters
          selectedMonth={salaryMonth}
          setSelectedMonth={setSalaryMonth}
          selectedYear={salaryYear}
          setSelectedYear={setSalaryYear}
        />

        <SalaryRecordStats records={filteredSalaryRecords} />

        <SalaryRecordTable records={filteredSalaryRecords} />
      </div>
    </div>
  );
}

export default Payroll;
