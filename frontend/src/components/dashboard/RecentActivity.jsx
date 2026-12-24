import {
  UserPlus,
  CalendarClock,
  ClipboardCheck,
  Activity,
  ArrowUpRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import { recentActivities } from "../../data/dummyData";

const activityIcons = {
  joined: UserPlus,
  leave: CalendarClock,
  attendance: ClipboardCheck,
};

const activityColors = {
  joined: {
    bg: "bg-[var(--color-info-bg)]",
    text: "text-[var(--color-info)]",
    dot: "bg-[var(--color-info)]",
  },
  leave: {
    bg: "bg-[var(--color-success-bg)]",
    text: "text-[var(--color-success)]",
    dot: "bg-[var(--color-success)]",
  },
  attendance: {
    bg: "bg-[var(--color-accent-light)]",
    text: "text-[var(--color-accent-dark)]",
    dot: "bg-[var(--color-accent)]",
  },
};

function RecentActivity() {
  return (
    <div className="h-full rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-6">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
            <Activity size={21} />
          </div>

          <div>
            <h3 className="text-base font-semibold tracking-tight text-[var(--color-text-primary)]">
              Recent Activity
            </h3>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Latest employee updates
            </p>
          </div>
        </div>

        <span className="rounded-full bg-[var(--color-success-bg)] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[var(--color-success)]">
          Recent
        </span>
      </div>

      {/* Timeline */}
      <div className="space-y-0">
        {recentActivities.map((activity, index) => {
          const Icon = activityIcons[activity.type] || Activity;
          const colors =
            activityColors[activity.type] || activityColors.joined;

          const isLast = index === recentActivities.length - 1;

          return (
            <div
              key={activity.id}
              className="group relative flex gap-4 pb-6 last:pb-0"
            >
              {/* Timeline Line */}
              {!isLast && (
                <div className="absolute bottom-0 left-[19px] top-10 w-px bg-[var(--color-border)]" />
              )}

              {/* Icon */}
              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.bg} ${colors.text} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={18} />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 border-b border-[var(--color-border)] pb-5 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--color-text-secondary)] transition group-hover:text-[var(--color-text-primary)]">
                    {activity.name}
                  </p>

                  <span className="whitespace-nowrap text-[11px] font-medium text-[var(--color-text-muted)]">
                    {activity.time}
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">
                  {activity.action}
                </p>

                <div className="mt-2 flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />

                  <span className="text-[10px] font-medium capitalize text-[var(--color-text-muted)]">
                    {activity.type}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {recentActivities.length === 0 && (
          <div className="py-10 text-center">
            <Activity
              className="mx-auto text-[var(--color-text-light)]"
              size={28}
            />

            <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
              No recent activity
            </p>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Employee updates will appear here.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-5 border-t border-[var(--color-border)] pt-4">
        <Link
          to="/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent-dark)] transition duration-200 hover:text-[var(--color-primary)]"
        >
          Explore employees
          <ArrowUpRight
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>

    </div>
  );
}

export default RecentActivity;