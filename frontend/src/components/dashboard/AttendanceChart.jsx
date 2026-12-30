import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { useState } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useWeeklyAttendanceQuery } from "../../services/attendanceApi";
import { officeDate, weekStart } from "../../services/attendanceData";
import { ChartNoAxesCombined, Users } from "lucide-react";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-xl shadow-black/5">
      <p className="mb-2 text-xs font-bold text-[var(--color-text-primary)]">
        {label}
      </p>

      {payload.map((item) => (
        <div
          key={item.dataKey}
          className="flex items-center justify-between gap-5 py-1"
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-[var(--color-text-secondary)]">
              {item.name}
            </span>
          </div>

          <span className="text-xs font-bold text-[var(--color-text-primary)]">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function AttendanceChart() {
  const { timezone, user } = useWorkspace();
  const [week, setWeek] = useState("This Week");
  const monday = weekStart(officeDate(timezone), week === "Last Week");
  const { currentData: weeklyAttendance, isError, refetch } = useWeeklyAttendanceQuery(
    { userId: user.id, monday }, { refetchOnMountOrArgChange: true, pollingInterval: week === "This Week" ? 60000 : 0 },
  );
  return (
    <div className="h-full rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-shadow duration-300 hover:shadow-lg hover:shadow-black/[0.03] sm:p-6">

      {/* Header */}
      <div className="mb-4 sm:mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <ChartNoAxesCombined size={21} />
          </div>

          <div>
            <h3 className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
              Weekly Attendance
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Employee attendance overview
            </p>
          </div>
        </div>

        <select
          value={week}
          onChange={event => setWeek(event.target.value)}
          className="cursor-pointer rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent)]/20"
        >
          <option>This Week</option>
          <option>Last Week</option>
        </select>
      </div>

      {/* Legend */}
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            Present (credited days)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-danger)]" />
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            Absent
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />Leave
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />Short days
        </div>
        <div className="ml-auto flex items-center gap-2 text-xs text-[var(--color-text-light)]">
          <Users size={14} />
          {isError ? <button className="underline" onClick={refetch}>Attendance unavailable. Retry</button> : weeklyAttendance ? "Weekly data" : "Loading..."}
        </div>
      </div>

      {/* Chart */}
      <div className="h-52 w-full sm:h-[280px]">
        {weeklyAttendance && !isError && !weeklyAttendance.some(day => day.present || day.shortDay || day.absent || day.leave) ?
          <p className="grid h-full place-items-center text-center text-sm text-[var(--color-text-muted)]" role="status">
            No present, half-day, short-day, leave or absent records for this week.
          </p> :
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={isError ? [] : weeklyAttendance ?? []}
            barGap="8%"
            margin={{
              top: 10,
              right: 5,
              left: -22,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 5"
              vertical={false}
              stroke="var(--color-border)"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "var(--color-text-muted)",
                fontSize: 11,
                fontWeight: 500,
              }}
              dy={12}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "var(--color-text-light)",
                fontSize: 11,
              }}
              allowDecimals={false}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                fill: "var(--color-surface-secondary)",
                radius: 8,
              }}
            />

            <Bar
              dataKey="present"
              name="Present (credited days)"
              fill="var(--color-accent)"
              radius={[7, 7, 2, 2]}
              maxBarSize={32}
              isAnimationActive={false}
            />

            <Bar
              dataKey="absent"
              name="Absent"
              fill="var(--color-danger)"
              radius={[7, 7, 2, 2]}
              maxBarSize={32}
              isAnimationActive={false}
            />
            <Bar dataKey="leave" name="Leave" fill="#8b5cf6" radius={[7, 7, 2, 2]} maxBarSize={32} isAnimationActive={false} />
            <Bar dataKey="shortDay" name="Short days" fill="#0d9488" radius={[7, 7, 2, 2]} maxBarSize={32} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>}
      </div>

      {/* Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-4">
        <p className="text-[11px] text-[var(--color-text-muted)]">
          Attendance distribution across the week
        </p>

        <span className="rounded-lg bg-[var(--color-accent-light)] px-2.5 py-1 text-[10px] font-bold text-[var(--color-accent-dark)]">
          WEEKLY
        </span>
      </div>

    </div>
  );
}

export default AttendanceChart;