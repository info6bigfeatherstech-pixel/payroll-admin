import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { weeklyAttendance } from "../../data/dummyData";

function AttendanceChart() {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card">

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            Weekly Attendance
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Employee attendance overview
          </p>
        </div>

        <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-primary">
          <option>This Week</option>
          <option>Last Week</option>
        </select>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyAttendance}
            barGap={8}
            margin={{ top: 5, right: 5, left: -20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 12 }}
            />

            <Tooltip
              cursor={{ fill: "#F8FAFC" }}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #E2E8F0",
                fontSize: "12px",
              }}
            />

            <Legend
              iconType="circle"
              wrapperStyle={{
                fontSize: "12px",
                paddingTop: "15px",
              }}
            />

            <Bar
              dataKey="present"
              name="Present"
              fill="#2563EB"
              radius={[5, 5, 0, 0]}
              maxBarSize={28}
            />

            <Bar
              dataKey="absent"
              name="Absent"
              fill="#F87171"
              radius={[5, 5, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default AttendanceChart;