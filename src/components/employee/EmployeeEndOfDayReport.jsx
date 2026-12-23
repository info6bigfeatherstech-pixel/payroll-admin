import { useState } from "react";
import { ClipboardCheck, Send } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const getTodayDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
};

function EmployeeEndOfDayReport({ employee }) {
  const { endOfDayReports, setEndOfDayReports } = useWorkspace();
  const today = getTodayDate();
  const existingReport = endOfDayReports.find(
    (report) => report.employeeId === employee.employeeId && report.date === today,
  );
  const [workSummary, setWorkSummary] = useState(() => existingReport?.workSummary || "");
  const [pendingWork, setPendingWork] = useState(() => existingReport?.pendingWork || "");
  const [message, setMessage] = useState("");

  const submitReport = (event) => {
    event.preventDefault();
    const report = {
      id: existingReport?.id || `EOD-${employee.employeeId}-${today}`,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      department: employee.department,
      date: today,
      workSummary: workSummary.trim(),
      pendingWork: pendingWork.trim(),
      submittedAt: new Date().toISOString(),
    };

    setEndOfDayReports((current) => [
      report,
      ...current.filter((item) => !(item.employeeId === employee.employeeId && item.date === today)),
    ]);
    setMessage("Your end-of-day report has been submitted.");
  };

  const fieldClass = "mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent-light)]";

  return (
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
            <ClipboardCheck size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">End of day report</h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Share what you completed today{existingReport ? " · Already submitted" : ""}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--color-surface-secondary)] px-3 py-1.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
          {new Date(`${today}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </div>

      {message && (
        <p role="status" className="mb-3 rounded-lg bg-[var(--color-success-bg)] px-3 py-2 text-xs text-[var(--color-success)]">
          {message}
        </p>
      )}

      <form onSubmit={submitReport} className="space-y-3">
        <label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">
          Work completed today
          <textarea
            required
            maxLength={1200}
            rows={3}
            value={workSummary}
            onChange={(event) => { setWorkSummary(event.target.value); setMessage(""); }}
            placeholder="List tasks, milestones, or work completed today"
            className={fieldClass}
          />
        </label>
        <label className="block text-[11px] font-semibold text-[var(--color-text-secondary)]">
          Pending work or blockers <span className="font-normal text-[var(--color-text-muted)]">(optional)</span>
          <textarea
            maxLength={600}
            rows={2}
            value={pendingWork}
            onChange={(event) => { setPendingWork(event.target.value); setMessage(""); }}
            placeholder="Mention unfinished work or anything blocking progress"
            className={fieldClass}
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] text-[var(--color-text-muted)]">
            {existingReport ? "Submitting again will update today's report." : "Your report will be visible to HR and Super Admin."}
          </p>
          <button
            type="submit"
            disabled={!workSummary.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={13} />
            {existingReport ? "Update report" : "Submit report"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default EmployeeEndOfDayReport;
