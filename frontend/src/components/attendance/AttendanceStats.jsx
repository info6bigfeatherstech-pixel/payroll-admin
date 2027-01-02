import {
  Users,
  UserCheck,
  UserX,
  Clock,
  CalendarOff,
  ArrowUpRight,
} from "lucide-react";

import { dailyTotals, duration } from "../../services/attendanceRecords";

function AttendanceStats({ records }) {
  const counts = dailyTotals(records);
  const stats = [
    ["Records", "total", Users, "blue", "Calculated attendance days"],
    ["Present", "PRESENT", UserCheck, "green", "Full days present"],
    ["Absent", "ABSENT", UserX, "red", "Recorded absences"],
    ["Late Arrivals", "late", Clock, "orange", "Finalized days only"],
    ["Short Day", "SHORT_DAY", Clock, "blue", "Days marked as short"],
    ["Half Day", "HALF_DAY", Clock, "purple", "Includes half-day leave"],
    ["Leave", "LEAVE", CalendarOff, "purple", "Full days on leave"],
    ["Holiday (H)", "HOLIDAY", CalendarOff, "purple", "Company holidays"],
    ["Weekly Off", "WEEKLY_OFF", CalendarOff, "blue", "Scheduled days off"],
    ["Missing Punch", "MISSING_PUNCH", CalendarOff, "red", "Incomplete punch pairs"],
    ["In Progress", "IN_PROGRESS", Clock, "green", "Open attendance days"],
    ["Finalized", "finalizedDays", UserCheck, "green", "Completed records"],
    ["Pending", "pendingDays", Clock, "orange", "Awaiting finalization"],
    ["Worked", "workedMinutes", Clock, "blue", "Finalized days only"],
    ["Late minutes", "lateMinutes", Clock, "orange", "Finalized days only"],
  ].map(([title, key, icon, color, subtitle]) => ({
    title, icon, color, subtitle, value: key === "workedMinutes" ? duration(counts[key]) : counts[key],
    percentage: key === "total" || key.endsWith("Minutes") ? null : counts.total ? Math.round(counts[key] * 100 / counts.total) : 0,
  }));

  const styles = {
    blue: {
      icon: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
      bar: "bg-[var(--color-accent)]",
      accent: "bg-[var(--color-accent-light)]",
    },
    green: {
      icon: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
      bar: "bg-[var(--color-success)]",
      accent: "bg-[var(--color-success-bg)]",
    },
    red: {
      icon: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
      bar: "bg-[var(--color-danger)]",
      accent: "bg-[var(--color-danger-bg)]",
    },
    orange: {
      icon: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
      bar: "bg-[var(--color-warning)]",
      accent: "bg-[var(--color-warning-bg)]",
    },
    purple: {
      icon: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
      bar: "bg-[var(--color-info)]",
      accent: "bg-[var(--color-info-bg)]",
    },
  };

  return (
    <div className="stats-grid grid grid-cols-3 gap-1.5 sm:gap-3 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const style = styles[stat.color];

        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-2 text-center shadow-sm sm:p-4 sm:text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"
          >
            <div className="hidden items-start justify-between sm:flex lg:hidden">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}
              >
                <Icon size={19} strokeWidth={2} />
              </div>

              <div className={`rounded-lg p-2 ${style.accent}`}>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--color-text-muted)] transition group-hover:text-[var(--color-text-primary)]"
                />
              </div>
            </div>

            <div className="stat-content sm:mt-4">
              <p className="stat-label text-[11px] font-medium sm:text-[13px] text-[var(--color-text-secondary)]">
                {stat.title}
              </p>

              <div className="mt-1 flex flex-wrap items-end justify-center gap-1 sm:justify-between">
                <h3 className="text-sm font-semibold tracking-tight sm:text-2xl text-[var(--color-text-primary)]">
                  {stat.value}
                </h3>

                {stat.percentage !== null && (
                  <span className="mb-1 hidden text-xs font-bold sm:inline text-[var(--color-text-muted)]">
                    {stat.percentage}%
                  </span>
                )}
              </div>

              <p title={stat.subtitle} className="stat-detail mt-1.5 hidden text-[11px] sm:block text-[var(--color-text-muted)]">
                {stat.subtitle}
              </p>
            </div>

            {stat.percentage !== null && (
              <div className="mt-1 h-1 sm:mt-3 sm:h-1.5 lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-0.5 overflow-hidden rounded-full bg-[var(--color-surface-hover)]">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                  style={{
                    width: `${stat.percentage}%`,
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default AttendanceStats;
