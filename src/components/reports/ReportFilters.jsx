import { Filter, RotateCcw } from "lucide-react";

const ReportFilters = ({
  reportType,
  setReportType,
  month,
  setMonth,
  year,
  setYear,
  selectedDate,
  setSelectedDate,
  onReset,
}) => {
  const months = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
  ];

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <Filter size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Filter Reports</h3>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Choose a report type and reporting period.</p>
          </div>
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:max-w-3xl lg:grid-cols-3">
          <label className="grid gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
            Report type
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
            >
              <option value="attendance">Attendance Report</option>
              <option value="payroll">Payroll Report</option>
              <option value="salary-history">Salary History Report</option>
              <option value="end-of-day">End of Day Report</option>
              <option value="leave">Leave Report</option>
            </select>
          </label>

          {reportType === "end-of-day" ? (
            <label className="grid gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)] sm:col-span-1">
              Report date
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                aria-label="End of day report date"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
              />
            </label>
          ) : (
            <>
              <label className="grid gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                Month
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                >
                  {months.map((item, index) => (
                    <option key={item} value={index + 1}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[var(--color-text-muted)]">
                Year
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  aria-label="Report year"
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-2.5 text-sm font-medium normal-case tracking-normal text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </label>
            </>
          )}
        </div>
        <div className="flex sm:justify-end">
          <button
            onClick={onReset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] sm:w-auto"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportFilters;
