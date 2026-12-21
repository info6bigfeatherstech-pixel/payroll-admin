import {
  CalendarDays,
  Download,
} from "lucide-react";

import { dashboardStats } from "../data/dummyData";

import StatCard from "../components/dashboard/StatCard";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import AttendanceSummary from "../components/dashboard/AttendanceSummary";
import AttendanceTable from "../components/dashboard/AttendanceTable";
import RecentActivity from "../components/dashboard/RecentActivity";

function Dashboard() {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">

      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Welcome back, Admin!
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Here's what's happening with your organization today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-card">
            <CalendarDays size={17} className="text-primary" />
            {today}
          </div>

          <button className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark">
            <Download size={17} />
            Export Report
          </button>

        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard
            key={stat.id}
            stat={stat}
          />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        <div className="xl:col-span-2">
          <AttendanceChart />
        </div>

        <div>
          <AttendanceSummary />
        </div>

      </div>

      {/* Attendance Table */}
      <AttendanceTable />

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RecentActivity />

        <div className="flex flex-col justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 p-6 text-white shadow-soft">
          <p className="text-sm font-medium text-blue-100">
            Workforce Overview
          </p>

          <h3 className="mt-3 text-3xl font-bold">
            Your team, at a glance.
          </h3>

          <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
            Monitor employee attendance, manage workforce
            activity and keep your payroll operations organized
            from one place.
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-[87.2%] rounded-full bg-white" />
            </div>

            <span className="text-sm font-semibold">
              87.2%
            </span>
          </div>

          <p className="mt-2 text-xs text-blue-100">
            Today's attendance rate
          </p>
        </div>

      </div>

    </div>
  );
}

export default Dashboard;