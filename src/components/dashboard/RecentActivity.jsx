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
    bg: "bg-blue-50",
    text: "text-blue-600",
    dot: "bg-blue-500",
  },
  leave: {
    bg: "bg-violet-50",
    text: "text-violet-600",
    dot: "bg-violet-500",
  },
  attendance: {
    bg: "bg-orange-50",
    text: "text-orange-600",
    dot: "bg-orange-500",
  },
};

function RecentActivity() {
  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Activity size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-800">
              Recent Activity
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest employee updates
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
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
                <div className="absolute bottom-0 left-[19px] top-10 w-px bg-slate-100" />
              )}

              {/* Icon */}
              <div
                className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.bg} ${colors.text} transition-transform duration-300 group-hover:scale-110`}
              >
                <Icon size={18} />
              </div>

              {/* Content */}
              <div className="min-w-0 flex-1 border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800 transition group-hover:text-blue-700">
                    {activity.name}
                  </p>

                  <span className="whitespace-nowrap text-[11px] font-medium text-slate-400">
                    {activity.time}
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {activity.action}
                </p>

                <div className="mt-2 flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${colors.dot}`} />

                  <span className="text-[10px] font-medium capitalize text-slate-400">
                    {activity.type}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {recentActivities.length === 0 && (
          <div className="py-10 text-center">
            <Activity className="mx-auto text-slate-300" size={28} />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No recent activity
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Employee updates will appear here.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link
          to="/employees"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
        >
          Explore employees
          <ArrowUpRight size={14} />
        </Link>
      </div>

    </div>
  );
}

export default RecentActivity;