import {
  CalendarDays,
  Download,
  ArrowUpRight,
  Users,
  Clock3,
  Wallet,
  Activity,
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
    <div className="space-y-7">

      {/* Welcome Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Dashboard Overview
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, Admin!
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Here's what's happening with your organization.
              Manage your workforce and monitor daily operations
              from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
              <CalendarDays size={18} className="text-blue-600" />
              {today}
            </div>

            <button
              type="button"
              onClick={() => window.location.href = "/reports"}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark hover:shadow-md"
            >
              <Download size={17} />
              Export Report
            </button>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Organization Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Key workforce statistics at a glance
            </p>
          </div>

          <span className="hidden items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
            <Activity size={14} />
            Live Overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>

      {/* Attendance Analytics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Attendance Analytics
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track attendance trends and today's workforce status
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <AttendanceChart />
          </div>

          <div className="min-w-0">
            <AttendanceSummary />
          </div>
        </div>
      </section>

      {/* Attendance Records */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Attendance Records
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Recent employee attendance information
          </p>
        </div>

        <AttendanceTable />
      </section>

      {/* Activity and Workforce Overview */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Activity & Workforce
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Recent updates and workforce performance
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <RecentActivity />

          <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#172b50] via-[#1e3a70] to-[#2456a0] p-7 text-white shadow-lg">
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[30px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-20 -left-16 h-52 w-52 rounded-full border-[35px] border-white/5" />

            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <Users size={22} />
              </div>

              <p className="mt-5 text-sm font-medium text-blue-200">
                Workforce Overview
              </p>

              <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Your team, at a glance.
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-blue-100">
                Monitor employee attendance, manage workforce
                activity and keep your payroll operations
                organized from one place.
              </p>
            </div>

            <div className="relative mt-8">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-blue-100">
                  Today's attendance rate
                </span>
                <span className="font-bold text-white">
                  87.2%
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full w-[87.2%] rounded-full bg-gradient-to-r from-cyan-300 to-white" />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                <div className="flex items-center gap-2 text-xs text-blue-100">
                  <Clock3 size={15} />
                  Daily workforce summary
                </div>

                <a
                  href="/attendance"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white transition hover:text-blue-200"
                >
                  View Details
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;