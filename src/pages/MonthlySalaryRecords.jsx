import { useState } from "react";
import { salaryRecords } from "../data/salaryRecordData";
import SalaryRecordStats from "../components/payroll/SalaryRecordStats";
import SalaryRecordFilters from "../components/payroll/SalaryRecordFilters";
import SalaryRecordTable from "../components/payroll/SalaryRecordTable";

const MonthlySalaryRecords = () => {
  const [selectedMonth, setSelectedMonth] = useState("12");
  const [selectedYear, setSelectedYear] = useState("2026");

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Monthly Salary Records
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          View and track employee salary payments month-wise.
        </p>
      </div>

      <SalaryRecordFilters
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
      />

      <SalaryRecordStats records={filteredRecords} />

      <SalaryRecordTable records={filteredRecords} />
    </div>
  );
};

export default MonthlySalaryRecords;