import {
  UserPlus,
  CalendarClock,
  ClipboardCheck,
} from "lucide-react";

import { recentActivities } from "../../data/dummyData";

const activityIcons = {
  joined: UserPlus,
  leave: CalendarClock,
  attendance: ClipboardCheck,
};

const activityColors = {
  joined: "bg-blue-50 text-blue-600",
  leave: "bg-purple-50 text-purple-600",
  attendance: "bg-orange-50 text-orange-600",
};

function RecentActivity() {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card">

      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-800">
          Recent Activity
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          Latest employee updates
        </p>
      </div>

      <div className="space-y-5">
        {recentActivities.map((activity) => {
          const Icon = activityIcons[activity.type];

          return (
            <div
              key={activity.id}
              className="flex items-start gap-3"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activityColors[activity.type]}`}
              >
                <Icon size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-700">
                  {activity.name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {activity.action}
                </p>

                <p className="mt-1 text-[11px] text-slate-400">
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

export default RecentActivity;