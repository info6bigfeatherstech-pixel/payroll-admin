import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

function Navbar({ setMobileOpen }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">

        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 hover:text-blue-600 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
            Admin Dashboard
          </h1>

          <p className="mt-0.5 hidden text-xs font-medium text-slate-400 sm:block">
            Manage your workforce and payroll
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-4 lg:gap-5">

        {/* Search */}
        <div className="group hidden h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 transition-all duration-200 hover:border-blue-200 hover:bg-white focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/5 md:flex">
          <Search
            size={17}
            className="text-slate-400 transition group-focus-within:text-blue-500"
          />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-32 bg-transparent text-[13px] font-medium text-slate-700 outline-none placeholder:font-normal placeholder:text-slate-400 lg:w-44"
          />

          <span className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">
            /
          </span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 ${
              notificationOpen
                ? "bg-blue-50 text-blue-600"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            <Bell size={20} strokeWidth={1.8} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
          </button>

          {notificationOpen && (
            <div className="absolute right-0 top-12 z-50 w-72 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
              <div className="border-b border-slate-100 px-4 py-3">
                <h3 className="text-sm font-bold text-slate-800">
                  Notifications
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Your latest updates
                </p>
              </div>

              <div className="px-4 py-5 text-center">
                <Bell size={22} className="mx-auto text-slate-300" />
                <p className="mt-2 text-xs text-slate-500">
                  No new notifications
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative border-l border-slate-200 pl-3 sm:pl-5">

          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 rounded-xl py-1.5 transition hover:bg-slate-50 sm:px-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 text-xs font-bold text-blue-700 ring-1 ring-blue-200/60">
              AD
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-[13px] font-bold text-slate-800">
                Admin User
              </p>

              <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-slate-400 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10">

              <div className="border-b border-slate-100 px-3 py-3">
                <p className="text-sm font-bold text-slate-800">
                  Admin User
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Administrator
                </p>
              </div>

              <div className="space-y-1 pt-2">

                <button
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                >
                  <UserRound size={17} />
                  My Profile
                </button>

                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
                >
                  <Settings size={17} />
                  Settings
                </Link>

                <button
                  onClick={() => setProfileOpen(false)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-500 transition hover:bg-rose-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

export default Navbar;