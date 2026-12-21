import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Wallet,
  CalendarDays,
  FileBarChart,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  BriefcaseBusiness,
  ListTodo,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Employees", path: "/employees", icon: Users },
  { name: "Attendance", path: "/attendance", icon: CalendarCheck },
  { name: "Task Assignment", path: "/tasks", icon: ListTodo, },
  { name: "Payroll", path: "/payroll", icon: Wallet },
  { name: "Leaves", path: "/leaves", icon: CalendarDays },
  { name: "Reports", path: "/reports", icon: FileBarChart },
  { name: "Settings", path: "/settings", icon: Settings },
];

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen flex-col
        bg-sidebar text-white transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary">
              <BriefcaseBusiness size={22} />
            </div>

            {!collapsed && (
              <div>
                <h2 className="whitespace-nowrap text-lg font-bold">PayFlow</h2>
                <p className="text-xs text-slate-400">Payroll Management</p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:block"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Main Menu
            </p>
          )}

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.name : ""}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 transition-colors
                    ${
                      isActive
                        ? "bg-primary text-white shadow-lg shadow-blue-900/20"
                        : "text-slate-400 hover:bg-white/10 hover:text-white"
                    }
                    ${collapsed ? "justify-center" : ""}`
                  }
                >
                  <Icon size={20} className="shrink-0" />

                  {!collapsed && (
                    <span className="text-sm font-medium">{item.name}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom section */}
        <div className="border-t border-white/10 p-3">
          <button
            title={collapsed ? "Logout" : ""}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut size={20} />
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
