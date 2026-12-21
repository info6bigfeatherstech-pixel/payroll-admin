import { useMemo, useState } from "react";

import ReportStats from "../components/reports/ReportStats";
import ReportFilters from "../components/reports/ReportFilters";
import ReportTable from "../components/reports/ReportTable";

import {
  reportSummary,
  attendanceReport,
  payrollReport,
  leaveReport,
} from "../data/reportData";

const Reports = () => {
  const [reportType, setReportType] = useState("attendance");
  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2026");

  const reportData = useMemo(() => {
    switch (reportType) {
      case "payroll":
        return payrollReport;
      case "leave":
        return leaveReport;
      default:
        return attendanceReport;
    }
  }, [reportType]);

  const handleReset = () => {
    setReportType("attendance");
    setMonth("12");
    setYear("2026");
  };

  const handleExport = () => {
    if (!reportData.length) return;

    const headers = Object.keys(reportData[0]);

    const csvRows = [
      headers.join(","),
      ...reportData.map((row) =>
        headers
          .map((header) => {
            const value = String(row[header] ?? "");
            return `"${value.replace(/"/g, '""')}"`;
          })
          .join(",")
      ),
    ];

    const csvContent = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${reportType}-report-${month}-${year}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Reports
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View and analyze your organization's reports.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <ReportStats summary={reportSummary} />

      {/* Report Filters */}
      <ReportFilters
        reportType={reportType}
        setReportType={setReportType}
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
        onReset={handleReset}
      />

      {/* Report Table */}
      <ReportTable
        reportType={reportType}
        data={reportData}
        onExport={handleExport}
      />
    </div>
  );
};

export default Reports;