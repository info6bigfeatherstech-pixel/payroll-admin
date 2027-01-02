import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useDailyRecordsQuery } from "../../services/attendanceApi";
import { dailyTotals, duration } from "../../services/attendanceRecords";

const statuses = [
  ["PRESENT", "Present", "var(--color-success)"],
  ["IN_PROGRESS", "In progress", "var(--color-primary)"],
  ["ABSENT", "Absent", "var(--color-danger)"],
  ["LEAVE", "Leave", "#8b5cf6"],
  ["SHORT_DAY", "Short day", "#0d9488"],
  ["HALF_DAY", "Half day", "var(--color-warning)"],
  ["MISSING_PUNCH", "Missing punch", "#b86197"],
  ["HOLIDAY", "Holiday", "#d97706"],
  ["WEEKLY_OFF", "Weekly off", "var(--color-text-muted)"],
];

export default function AttendanceSummary({ date, today = date }) {
  const { currentData, error, refetch } = useDailyRecordsQuery(
    { collection: "attendance/summary", date },
    { pollingInterval: 60000, refetchOnMountOrArgChange: true },
  );
  if (error) return <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>;
  if (!currentData) return <p role="status">Loading summary...</p>;

  const counts = dailyTotals(currentData);
  const rows = statuses.map(([key, name, color]) => ({ name, color, value: counts[key] }));
  const slices = rows.filter(row => row.value > 0);
  const percent = value => Number((100 * value / counts.total).toFixed(1)) + "%";

  return (
    <section className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[var(--color-text-primary)] sm:rounded-3xl sm:p-5">
      <h3 className="text-sm font-semibold tracking-tight sm:text-base">{date === today ? "Today's Attendance Summary" : "Attendance - " + date}</h3>
      <div className="my-3 flex flex-wrap items-center justify-center gap-3 sm:my-5 sm:gap-5 xl:flex-col 2xl:flex-row">
        <div className="relative aspect-square w-[43%] min-w-28 max-w-48 [container-type:inline-size] xl:w-44 2xl:w-[43%]">
          {counts.total ? (
            <ResponsiveContainer width="100%" aspect={1} minWidth={0}>
              <PieChart margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
                <Pie data={slices} dataKey="value" nameKey="name" innerRadius="73%" outerRadius="98%"
                  paddingAngle={slices.length > 1 ? 2 : 0} stroke="none" isAnimationActive={false}>
                  {slices.map(row => <Cell key={row.name} fill={row.color} />)}
                </Pie>
                <Tooltip wrapperStyle={{ zIndex: 1 }} allowEscapeViewBox={{ x: true }}
                  formatter={value => value + " (" + percent(value) + ")"}
                  contentStyle={{ fontSize: 11, borderRadius: 10, background: "var(--color-surface)" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="absolute inset-0 rounded-full border-[12cqw] border-[var(--color-surface-secondary)]" />}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <strong className="text-[16cqw] leading-tight">{counts.total ? percent(counts.PRESENT) : "--"}</strong>
            <span className="text-[9cqw] text-[var(--color-text-secondary)]">{counts.total ? "Present" : "No records"}</span>
          </div>
        </div>
        <dl className="min-w-[124px] flex-1 space-y-1.5 xl:w-full 2xl:w-auto text-[11px] sm:space-y-2 sm:text-xs">
          {rows.map(row => (
            <div key={row.name} className="flex items-center justify-between gap-1">
              <dt className="flex items-center gap-1.5">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: row.color }} />
                {row.name}
              </dt>
              <dd className="font-semibold tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <dl className="grid grid-cols-3 rounded-xl bg-[var(--color-surface-secondary)] py-2 text-center">
        {[["Records", counts.total], ["Finalized", counts.finalizedDays], ["Pending", counts.pendingDays]].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] text-[var(--color-text-secondary)]">{label}</dt>
            <dd className="text-base font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs leading-5 text-[var(--color-text-secondary)]">
        Finalized days: {duration(counts.workedMinutes)} worked, {counts.lateMinutes} min late
      </p>
    </section>
  );
}
