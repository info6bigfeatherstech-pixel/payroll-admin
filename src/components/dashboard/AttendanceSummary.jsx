import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { attendanceDistribution } from "../../data/dummyData";

const COLORS = ["#16A34A", "#DC2626", "#9333EA"];

function AttendanceSummary() {
  const total = attendanceDistribution.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5 shadow-card">

      <div>
        <h3 className="text-base font-bold text-slate-800">
          Attendance Summary
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          Today's attendance distribution
        </p>
      </div>

      <div className="relative mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={attendanceDistribution}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={78}
              paddingAngle={3}
              stroke="none"
            >
              {attendanceDistribution.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index]}
                />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-slate-800">
            {total}
          </span>
          <span className="text-xs text-slate-400">
            Employees
          </span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {attendanceDistribution.map((item, index) => (
          <div
            key={item.name}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: COLORS[index] }}
              />

              <span className="text-sm text-slate-600">
                {item.name}
              </span>
            </div>

            <span className="text-sm font-semibold text-slate-800">
              {item.value}
            </span>
          </div>
        ))}
      </div>

    </div>
  );
}

export default AttendanceSummary;