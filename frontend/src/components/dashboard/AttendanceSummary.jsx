import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  Users,
  UserCheck,
  UserX,
  Clock3,
} from "lucide-react";

import { useDailyRecordsQuery } from "../../services/attendanceApi";
import { dailyTotals, duration } from "../../services/attendanceRecords";

const COLORS = [
  "var(--color-success)",
  "var(--color-danger)",
  "var(--color-info)",
];

const iconMap = {
  Present: UserCheck,
  Absent: UserX,
  "Other statuses": Clock3,
};

const colorStyles = {
  Present: {
    bg: "bg-[var(--color-success-bg)]",
    text: "text-[var(--color-success)]",
  },
  Absent: {
    bg: "bg-[var(--color-danger-bg)]",
    text: "text-[var(--color-danger)]",
  },
  "Other statuses": {
    bg: "bg-[var(--color-info-bg)]",
    text: "text-[var(--color-info)]",
  },
};

function AttendanceSummary({ date }) {
  const { currentData, error, refetch } = useDailyRecordsQuery(
    { collection: "attendance/summary", date }, { pollingInterval: 60000, refetchOnMountOrArgChange: true },
  );
  if (error) return <p role="alert">{error.message} <button className="underline" onClick={refetch}>Retry</button></p>;
  if (!currentData) return <p role="status">Loading summary...</p>;
  const counts = dailyTotals(currentData);
  const attendanceDistribution = [
    { name: "Present", value: counts.PRESENT },
    { name: "Absent", value: counts.ABSENT },
    { name: "Other statuses", value: counts.total - counts.PRESENT - counts.ABSENT },
  ];
  const total = attendanceDistribution.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const present = attendanceDistribution.find(
    (item) => item.name === "Present"
  )?.value || 0;

  const attendanceRate = total > 0
    ? ((present / total) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="h-full rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-shadow duration-300 hover:shadow-lg hover:shadow-black/[0.03] sm:p-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
            Attendance Summary
          </h3>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Today's attendance distribution
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
          <Users size={20} />
        </div>
      </div>

      {/* Donut Chart */}
      <div className="relative mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={attendanceDistribution}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={57}
              outerRadius={80}
              paddingAngle={4}
              stroke="none"
              cornerRadius={5}
              animationDuration={900}
            >
              {attendanceDistribution.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              formatter={(value, name) => [value, name]}
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid var(--color-border)",
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text-primary)",
                fontSize: "12px",
                boxShadow: "0 8px 25px rgba(41, 41, 41, 0.06)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[32px] font-semibold tracking-tight text-[var(--color-text-primary)]">
            {total ? attendanceRate + "%" : "--"}
          </span>

          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Full days present
          </span>
        </div>
      </div>

      {/* Attendance records */}
      <div className="mb-6 flex items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3.5">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">
            Attendance records
          </p>

          <p className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            {total}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-primary)] text-[var(--color-accent)]">
          <Users size={19} />
        </div>
      </div>

      <p className="text-xs leading-5 text-[var(--color-text-secondary)]">
        {counts.finalizedDays} finalized / {counts.pendingDays} pending<br />
        Finalized days: {duration(counts.workedMinutes)} worked, {counts.lateMinutes} min late
      </p>
      {/* Attendance Breakdown */}
      <div className="space-y-5">
        {attendanceDistribution.map((item, index) => {
          const Icon = iconMap[item.name] || Users;

          const styles = colorStyles[item.name] || {
            bg: "bg-[var(--color-surface-secondary)]",
            text: "text-[var(--color-text-secondary)]",
          };

          const percentage = total > 0
            ? ((item.value / total) * 100).toFixed(1)
            : "0.0";

          return (
            <div key={item.name}>
              <div className="mb-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${styles.bg} ${styles.text}`}
                  >
                    <Icon size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {item.name}
                    </p>

                    <p className="text-[10px] text-[var(--color-text-light)]">
                      {percentage}% of records
                    </p>
                  </div>
                </div>

                <span className="text-sm font-bold text-[var(--color-text-primary)]">
                  {item.value}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: COLORS[index % COLORS.length],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

export default AttendanceSummary;