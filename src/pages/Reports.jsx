import { useMemo, useState } from "react";
import { CalendarDays, FileSpreadsheet } from "lucide-react";

import ReportStats from "../components/reports/ReportStats";
import ReportFilters from "../components/reports/ReportFilters";
import ReportTable from "../components/reports/ReportTable";
import EmployeeReportSection from "../components/reports/EmployeeReportSection";
import { useWorkspace } from "../context/WorkspaceContext";

import {
  reportSummary,
  attendanceReport,
  payrollReport,
  leaveReport,
} from "../data/reportData";
import { salaryRecords } from "../data/salaryRecordData";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

const Reports = () => {
  const { employees, attendance, endOfDayReports } = useWorkspace();
  const [reportType, setReportType] = useState("attendance");
  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2026");
  const [selectedDate, setSelectedDate] = useState(getTodayDate);

  const reportData = useMemo(() => {
    switch (reportType) {
      case "payroll":
        return payrollReport;
      case "salary-history":
        return salaryRecords
          .filter((record) =>
            record.month === monthNames[Number(month) - 1] &&
            String(record.year) === year
          )
          .map((record) => ({
            id: record.id,
            employeeId: record.employeeId,
            name: record.employeeName,
            department: record.department,
            basicSalary: record.basicSalary,
            allowances: record.allowances,
            deductions: record.deductions,
            grossSalary: Number(record.basicSalary || 0) + Number(record.allowances || 0),
            netSalary: record.netSalary,
            paymentDate: record.paymentDate || "Not Paid",
            status: record.status,
          }));
      case "end-of-day": {
        const attendanceByEmployee = new Map(
          attendance
            .filter((record) => record.date === selectedDate)
            .map((record) => [record.employeeId, record]),
        );
        const reportsByEmployee = new Map(
          endOfDayReports
            .filter((report) => report.date === selectedDate)
            .map((report) => [report.employeeId, report]),
        );
        return employees.map((employee) => {
          const record = attendanceByEmployee.get(employee.employeeId);
          const endOfDayReport = reportsByEmployee.get(employee.employeeId);
          return {
            id: `${selectedDate}-${employee.employeeId}`,
            employeeId: employee.employeeId,
            name: employee.name,
            department: employee.department || "—",
            checkIn: record?.checkIn && record.checkIn !== "--" ? record.checkIn : "—",
            checkOut: record?.checkOut && record.checkOut !== "--" ? record.checkOut : "—",
            workingHours: record?.workingHours && record.workingHours !== "--" ? record.workingHours : "—",
            status: record?.status || "No attendance record",
            method: record?.method && record.method !== "--" ? record.method : "—",
            workSummary: endOfDayReport?.workSummary || "—",
            pendingWork: endOfDayReport?.pendingWork || "—",
            reportStatus: endOfDayReport ? "Submitted" : "Not submitted",
            submittedAt: endOfDayReport?.submittedAt
              ? new Date(endOfDayReport.submittedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
              : "—",
          };
        });
      }
      case "leave":
        return leaveReport;
      default:
        return attendanceReport;
    }
  }, [reportType, month, year, employees, attendance, endOfDayReports, selectedDate]);

  const handleReset = () => {
    setReportType("attendance");
    setMonth("12");
    setYear("2026");
    setSelectedDate(getTodayDate());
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
    const reportPeriod = reportType === "end-of-day" ? selectedDate : `${month}-${year}`;
    link.download = `${reportType}-report-${reportPeriod}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[var(--color-text-secondary)]">
              <FileSpreadsheet size={14} className="text-[var(--color-accent-dark)]" />
              WORKSPACE INSIGHTS
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Reports &amp; Analytics
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Review attendance, payroll and leave activity for your organization.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-4 py-3 text-xs font-semibold text-[var(--color-text-secondary)]">
            <CalendarDays size={17} className="text-[var(--color-accent-dark)]" />
            {reportType === "end-of-day"
              ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </div>
        </div>
      </section>

      {/* Overview Cards */}
      {reportType !== "end-of-day" && <ReportStats summary={reportSummary} />}

      {/* Report Filters */}
      <ReportFilters
        reportType={reportType}
        setReportType={setReportType}
        month={month}
        setMonth={setMonth}
        year={year}
        setYear={setYear}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        onReset={handleReset}
      />

      {/* Report Table */}
      <ReportTable
        reportType={reportType}
        data={reportData}
        onExport={handleExport}
      />

      <EmployeeReportSection />
    </div>
  );
};

export default Reports;
