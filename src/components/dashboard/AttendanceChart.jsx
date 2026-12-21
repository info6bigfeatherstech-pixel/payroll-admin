import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { weeklyAttendance } from "../../data/dummyData";
import { ChartNoAxesCombined, Users } from "lucide-react";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
      <p className="mb-2 text-xs font-semibold text-slate-700">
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
            <span className="text-xs text-slate-500">
              {item.name}
            </span>
          </div>

          <span className="text-xs font-bold text-slate-800">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function AttendanceChart() {
  return (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">

      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ChartNoAxesCombined size={21} />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-800">
              Weekly Attendance
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Employee attendance overview
            </p>
          </div>
        </div>

        <select
          defaultValue="This Week"
          className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
        >
          <option>This Week</option>
          <option>Last Week</option>
        </select>
      </div>

      {/* Summary */}
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
          <span className="text-xs font-medium text-slate-600">
            Present
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="text-xs font-medium text-slate-600">
            Absent
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2 text-xs text-slate-400">
          <Users size={14} />
          Weekly data
        </div>
      </div>

      {/* Chart */}
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyAttendance}
            barGap={9}
            margin={{
              top: 10,
              right: 5,
              left: -22,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#EEF2F7"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#94A3B8",
                fontSize: 11,
                fontWeight: 500,
              }}
              dy={12}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#94A3B8",
                fontSize: 11,
              }}
              allowDecimals={false}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                fill: "#F8FAFC",
                radius: 6,
              }}
            />

            <Bar
              dataKey="present"
              name="Present"
              fill="#3B82F6"
              radius={[6, 6, 2, 2]}
              maxBarSize={32}
              animationDuration={800}
            />

            <Bar
              dataKey="absent"
              name="Absent"
              fill="#FB7185"
              radius={[6, 6, 2, 2]}
              maxBarSize={32}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-400">
          Attendance distribution across the week
        </p>

        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          Weekly
        </span>
      </div>

    </div>
  );
}

export default AttendanceChart;