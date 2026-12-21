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

import { attendanceDistribution } from "../../data/dummyData";

const COLORS = ["#10B981", "#F43F5E", "#8B5CF6"];

const iconMap = {
  Present: UserCheck,
  Absent: UserX,
  "On Leave": Clock3,
};

function AttendanceSummary() {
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
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            Attendance Summary
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Today's attendance distribution
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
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
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                fontSize: "12px",
                boxShadow: "0 8px 25px rgba(15, 23, 42, 0.08)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight text-slate-900">
            {attendanceRate}%
          </span>

          <span className="mt-1 text-xs font-medium text-slate-400">
            Present Rate
          </span>
        </div>
      </div>

      {/* Total Employees */}
      <div className="mb-5 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Total Employees
          </p>
          <p className="mt-1 text-xl font-bold text-slate-800">
            {total}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
          <Users size={19} />
        </div>
      </div>

      {/* Attendance Breakdown */}
      <div className="space-y-4">
        {attendanceDistribution.map((item, index) => {
          const Icon = iconMap[item.name] || Users;
          const percentage = total > 0
            ? ((item.value / total) * 100).toFixed(1)
            : "0.0";

          return (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${COLORS[index % COLORS.length]}15`,
                      color: COLORS[index % COLORS.length],
                    }}
                  >
                    <Icon size={16} />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {percentage}% of workforce
                    </p>
                  </div>
                </div>

                <span className="text-sm font-bold text-slate-800">
                  {item.value}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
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