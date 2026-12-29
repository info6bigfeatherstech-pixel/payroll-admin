import { useMemo, useState } from "react";
import { CalendarDays, ClipboardCheck, Clock3, UserRound, Wallet } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const years = ["2026", "2025", "2024"];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatDate = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const formatTime = (value) =>
  value
      ? new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      : "—";

const statusClass = (status) => {
  if (["Present", "Paid", "Approved"].includes(status)) {
    return "bg-[var(--color-success-bg)] text-[var(--color-success)]";
  }
  if (["Late", "Pending", "Processing"].includes(status)) {
    return "bg-[var(--color-warning-bg)] text-[var(--color-warning)]";
  }
  if (["Absent", "Rejected"].includes(status)) {
    return "bg-[var(--color-danger-bg)] text-[var(--color-danger)]";
  }
  return "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]";
};

function ReportSection({ title, icon: Icon, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-[var(--color-border)] px-4 py-3.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
          <Icon size={16} />
        </span>
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function EmptyReport({ children }) {
  return (
    <p className="px-4 py-6 text-center text-xs text-[var(--color-text-muted)]">
      {children}
    </p>
  );
}

export default function EmployeeReportSection({ salaryRecords = [] }) {
  const { employees, attendance, leaves, endOfDayReports } = useWorkspace();
  const [employeeId, setEmployeeId] = useState("");
  const [month, setMonth] = useState("12");
  const [year, setYear] = useState("2026");
  const selectedEmployee = employees.find((employee) => employee.employeeId === employeeId);
  const monthStart = `${year}-${String(month).padStart(2, "0")}-01`;
  const monthEnd = `${year}-${String(month).padStart(2, "0")}-${String(new Date(Number(year), Number(month), 0).getDate()).padStart(2, "0")}`;

  const employeeAttendance = useMemo(() => {
    if (!employeeId) return [];
    return attendance
      .filter((record) =>
        record.employeeId === employeeId &&
        record.date >= monthStart &&
        record.date <= monthEnd
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [attendance, employeeId, monthStart, monthEnd]);

  const employeeSalary = useMemo(() => {
    if (!employeeId) return [];
    return salaryRecords.filter((record) =>
      record.employeeId === employeeId &&
      record.month === months[Number(month) - 1] &&
      String(record.year) === year
    );
  }, [employeeId, month, year, salaryRecords]);

  const employeeLeaves = useMemo(() => {
    if (!employeeId) return [];
    return leaves
      .filter((leave) =>
        leave.employeeId === employeeId &&
        leave.fromDate <= monthEnd &&
        leave.toDate >= monthStart
      )
      .sort((a, b) => a.fromDate.localeCompare(b.fromDate));
  }, [leaves, employeeId, monthStart, monthEnd]);

  const employeeEndOfDayReports = useMemo(() => {
    if (!employeeId) return [];
    return endOfDayReports
      .filter((report) =>
        report.employeeId === employeeId &&
        report.date >= monthStart &&
        report.date <= monthEnd
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [endOfDayReports, employeeId, monthStart, monthEnd]);

  const approvedLeaveDays = employeeLeaves
    .filter((leave) => leave.status === "Approved")
    .reduce((total, leave) => total + Number(leave.days || 0), 0);
  const monthlyNetSalary = employeeSalary
    .reduce((total, record) => total + Number(record.netSalary || 0), 0);

  return (
    <section className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-light)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent-dark)]">
            Individual report
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Employee Report
          </h2>
          <p className="mt-1 max-w-md text-xs leading-5 text-[var(--color-text-muted)]">
            View one employee&apos;s attendance, salary, and leave for the selected month.
          </p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:min-w-[520px] lg:grid-cols-3">
          <select
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            aria-label="Select employee for individual report"
            className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-accent-light)] sm:col-span-2 lg:col-span-1"
          >
            <option value="">Select employee</option>
            {[...employees]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((employee) => (
                <option key={employee.employeeId} value={employee.employeeId}>
                  {employee.name} ({employee.employeeId})
                </option>
              ))}
          </select>
          <select
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            aria-label="Select individual report month"
            className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-accent-light)]"
          >
            {months.map((name, index) => (
              <option key={name} value={String(index + 1)}>{name}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            aria-label="Select individual report year"
            className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-2 focus:ring-[var(--color-accent-light)]"
          >
            {years.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>

      {!selectedEmployee ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-8 text-center">
          <UserRound size={22} className="mx-auto text-[var(--color-text-muted)]" />
          <p className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">Select an employee</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Their attendance, salary, and leave reports will appear here.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)]/60 px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-sm font-bold text-[var(--color-accent)]">
              {selectedEmployee.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--color-text-primary)]">{selectedEmployee.name}</p>
              <p className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                {selectedEmployee.employeeId} <span className="px-1">·</span> {selectedEmployee.department || "Department not assigned"}
              </p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-accent-dark)]">
              <CalendarDays size={14} />
              {months[Number(month) - 1]} {year}
            </span>
          </div>

          <div className="stats-grid grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {[
              { label: "Attendance entries", value: employeeAttendance.length, icon: Clock3 },
              { label: "Net salary", value: employeeSalary.length ? formatCurrency(monthlyNetSalary) : "—", icon: Wallet },
              { label: "Approved leave days", value: approvedLeaveDays, icon: CalendarDays },
              { label: "EOD submissions", value: employeeEndOfDayReports.length, icon: ClipboardCheck },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-3">
                <span className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
                  <Icon size={17} />
                </span>
                <div className="min-w-0">
                  <p className="stat-label truncate text-[10px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">{label}</p>
                  <p className="stat-value mt-0.5 truncate text-base font-bold text-[var(--color-text-primary)]">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
            <div className="md:col-span-2 2xl:col-span-1">
              <ReportSection title={`Attendance (${employeeAttendance.length})`} icon={Clock3}>
                {employeeAttendance.length ? (
                  <div className="max-h-80 overflow-auto">
                    <table className="w-full min-w-[440px] text-left text-xs">
                      <thead className="sticky top-0 bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                                <tr>
                                  {["Date", "In", "Out", "Hours", "Status"].map((heading) => (
                                    <th key={heading} className="px-3 py-2.5 font-bold">{heading}</th>
                                  ))}
                                </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-border)]">
                                {employeeAttendance.map((record) => (
                                  <tr key={record.id} className="transition-colors odd:bg-[var(--color-surface)] even:bg-[var(--color-surface-secondary)]/35 hover:bg-[var(--color-surface-hover)]">
                                    <td className="whitespace-nowrap px-3 py-2.5 text-[var(--color-text-secondary)]">{formatDate(record.date)}</td>
                                    <td className="whitespace-nowrap px-3 py-2.5 text-[var(--color-text-secondary)]">{record.checkIn || "—"}</td>
                                    <td className="whitespace-nowrap px-3 py-2.5 text-[var(--color-text-secondary)]">{record.checkOut || "—"}</td>
                                    <td className="whitespace-nowrap px-3 py-2.5 text-[var(--color-text-secondary)]">{record.workingHours || "—"}</td>
                                    <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${statusClass(record.status)}`}>{record.status}</span></td>
                                  </tr>
                                ))}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyReport>No attendance records for this month.</EmptyReport>}
              </ReportSection>
            </div>

            <ReportSection title={`Salary (${employeeSalary.length})`} icon={Wallet}>
              {employeeSalary.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[360px] text-left text-xs">
                    <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                      <tr>
                        {["Basic", "Allowance", "Deduction", "Net", "Status"].map((heading) => (
                          <th key={heading} className="px-3 py-2.5 font-bold">{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {employeeSalary.map((record) => (
                        <tr key={record.id} className="transition-colors odd:bg-[var(--color-surface)] even:bg-[var(--color-surface-secondary)]/35 hover:bg-[var(--color-surface-hover)]">
                          <td className="whitespace-nowrap px-3 py-3 text-[var(--color-text-secondary)]">{formatCurrency(record.basicSalary)}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-[var(--color-text-secondary)]">{formatCurrency(record.allowances)}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-[var(--color-text-secondary)]">{formatCurrency(record.deductions)}</td>
                          <td className="whitespace-nowrap px-3 py-3 font-bold text-[var(--color-text-primary)]">{formatCurrency(record.netSalary)}</td>
                          <td className="px-3 py-3"><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${statusClass(record.status)}`}>{record.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {employeeSalary.map((record) => (
                    <p key={`payment-${record.id}`} className="px-3 py-2 text-[10px] text-[var(--color-text-muted)]">
                      Payment date: {formatDate(record.paymentDate)}
                    </p>
                  ))}
                </div>
              ) : <EmptyReport>No salary records for this month.</EmptyReport>}
            </ReportSection>

            <ReportSection title={`Leave (${employeeLeaves.length})`} icon={CalendarDays}>
              {employeeLeaves.length ? (
                <div className="max-h-80 space-y-2 overflow-auto p-3">
                  {employeeLeaves.map((leave) => (
                    <article key={leave.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[var(--color-text-primary)]">{leave.leaveType}</p>
                          <p className="mt-1 text-[10px] text-[var(--color-text-muted)]">{formatDate(leave.fromDate)} – {formatDate(leave.toDate)} · {leave.days} day(s)</p>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${statusClass(leave.status)}`}>{leave.status}</span>
                      </div>
                      {leave.reason && <p className="mt-2 text-[10px] leading-4 text-[var(--color-text-secondary)]">Reason: {leave.reason}</p>}
                    </article>
                  ))}
                </div>
              ) : <EmptyReport>No leave records for this month.</EmptyReport>}
            </ReportSection>
          </div>

          <ReportSection
            title={`Monthly EOD report (${employeeEndOfDayReports.length} submitted)`}
            icon={ClipboardCheck}
          >
            {employeeEndOfDayReports.length ? (
              <>
                <p className="border-b border-[var(--color-border)] px-4 py-3 text-xs text-[var(--color-text-muted)]">
                  Automatically compiled from this employee&apos;s daily EOD submissions for {months[Number(month) - 1]} {year}.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                      <tr>
                        {["Date", "Work completed", "Pending work / blockers", "Submitted at"].map((heading) => (
                          <th key={heading} className="px-4 py-3 font-bold">{heading}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {employeeEndOfDayReports.map((report) => (
                        <tr key={report.id} className="transition-colors odd:bg-[var(--color-surface)] even:bg-[var(--color-surface-secondary)]/35 hover:bg-[var(--color-surface-hover)]">
                          <td className="whitespace-nowrap px-4 py-3 text-[var(--color-text-secondary)]">{formatDate(report.date)}</td>
                          <td className="min-w-[240px] whitespace-pre-wrap px-4 py-3 leading-5 text-[var(--color-text-secondary)]">{report.workSummary}</td>
                          <td className="min-w-[220px] whitespace-pre-wrap px-4 py-3 leading-5 text-[var(--color-text-secondary)]">{report.pendingWork || "—"}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-[var(--color-text-muted)]">{formatTime(report.submittedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <EmptyReport>No EOD submissions for this employee in {months[Number(month) - 1]} {year}.</EmptyReport>
            )}
          </ReportSection>
        </>
      )}
    </section>
  );
}
