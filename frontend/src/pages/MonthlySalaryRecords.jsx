import { useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Wallet, History } from "lucide-react";

import SalaryRecordStats from "../components/payroll/SalaryRecordStats";
import SalaryRecordFilters from "../components/payroll/SalaryRecordFilters";
import SalaryRecordTable from "../components/payroll/SalaryRecordTable";
import SalaryDetailsModal from "../components/payroll/SalaryDetailsModal";
import { useWorkspace } from "../context/WorkspaceContext";

const MonthlySalaryRecords = () => {
  const { salaryRecords } = useWorkspace();
  const [selectedMonth, setSelectedMonth] = useState("12");
  const [selectedYear, setSelectedYear] = useState("2026");
  const [selectedRecord, setSelectedRecord] = useState(null);

  const months = {
    "01": "January",
    "02": "February",
    "03": "March",
    "04": "April",
    "05": "May",
    "06": "June",
    "07": "July",
    "08": "August",
    "09": "September",
    "10": "October",
    "11": "November",
    "12": "December",
  };

  const filteredRecords = salaryRecords.filter((record) => {
    return (
      record.month === months[selectedMonth] &&
      String(record.year) === selectedYear
    );
  });

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Finance Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Monthly Salary Records
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              View, monitor and track employee salary payments with detailed
              month-wise payroll records.
            </p>
          </div>

          <div className="flex w-fit items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/80 px-4 py-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <History size={22} />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Selected Period
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                {months[selectedMonth]} {selectedYear}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Filters */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={20} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Salary Period
            </h2>
            <p className="text-xs text-slate-500">
              Select month and year to view salary records.
            </p>
          </div>
        </div>

        <SalaryRecordFilters
          selectedMonth={selectedMonth}
          setSelectedMonth={setSelectedMonth}
          selectedYear={selectedYear}
          setSelectedYear={setSelectedYear}
        />
      </section>

      {/* Salary Statistics */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Wallet size={20} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Salary Overview
            </h2>
            <p className="text-xs text-slate-500">
              Payment summary for {months[selectedMonth]} {selectedYear}.
            </p>
          </div>
        </div>

        <SalaryRecordStats records={filteredRecords} />
      </section>

      {/* Salary Records Table */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Employee Salary History
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Detailed salary breakdown and payment status of employees.
          </p>
        </div>

        <SalaryRecordTable records={filteredRecords} onView={setSelectedRecord} />
      </section>

      {selectedRecord && createPortal(
        <SalaryDetailsModal employee={selectedRecord} onClose={() => setSelectedRecord(null)} />,
        document.body,
      )}
    </div>
  );
};

export default MonthlySalaryRecords;