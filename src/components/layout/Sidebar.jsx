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
  { name: "Task Assignment", path: "/tasks", icon: ListTodo },
  { name: "Payroll", path: "/payroll", icon: Wallet },
  { name: "Leaves", path: "/leaves", icon: CalendarDays },
  { name: "Reports", path: "/reports", icon: FileBarChart },
  { name: "Settings", path: "/settings", icon: Settings },
];

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed left-0 top-0 z-50 flex h-screen flex-col
          overflow-hidden border-r border-white/[0.06]
          bg-gradient-to-b from-[#111c32] via-[#142039] to-[#101a2e]
          text-white shadow-2xl shadow-slate-950/20
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-20" : "w-64"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Brand Section */}
        <div
          className={`flex h-[82px] shrink-0 items-center border-b border-white/[0.07]
          ${collapsed ? "justify-center px-3" : "justify-between px-5"}`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/25">
              <BriefcaseBusiness size={22} strokeWidth={2.2} />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <h2 className="text-[19px] font-bold tracking-tight text-white">
                  PayFlow
                </h2>
                <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium uppercase tracking-[1.5px] text-slate-400">
                  Payroll Management
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden rounded-lg p-1.5 text-slate-400 transition-all hover:bg-white/10 hover:text-white lg:block"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={17} />
            ) : (
              <ChevronLeft size={17} />
            )}
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-3 py-7">
          {!collapsed && (
            <div className="mb-4 px-3">
              <p className="text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
                Workspace
              </p>
            </div>
          )}

          <nav className="space-y-1.5">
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
                    `
                    group relative flex items-center gap-3 overflow-hidden
                    rounded-xl px-3 py-3
                    transition-all duration-200
                    ${collapsed ? "justify-center" : ""}
                    ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-950/30"
                        : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                    }
                    `
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-white" />
                      )}

                      <div
                        className={`
                          flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
                          transition-colors
                          ${
                            isActive
                              ? "bg-white/15 text-white"
                              : "text-slate-400 group-hover:text-white"
                          }
                        `}
                      >
                        <Icon size={19} strokeWidth={isActive ? 2.3 : 1.8} />
                      </div>

                      {!collapsed && (
                        <span
                          className={`whitespace-nowrap text-[13px] ${
                            isActive
                              ? "font-semibold text-white"
                              : "font-medium"
                          }`}
                        >
                          {item.name}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {!collapsed && (
            <div className="mt-8 border-t border-white/[0.07] px-3 pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-slate-600">
                Manage your workforce
              </p>
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-white/[0.07] p-3">
          <button
            title={collapsed ? "Logout" : ""}
            className={`
              group flex w-full items-center gap-3 rounded-xl px-3 py-3
              text-slate-400 transition-all duration-200
              hover:bg-red-500/10 hover:text-red-400
              ${collapsed ? "justify-center" : ""}
            `}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center">
              <LogOut size={19} strokeWidth={1.8} />
            </div>

            {!collapsed && (
              <span className="text-[13px] font-medium">
                Logout
              </span>
            )}
          </button>

          {!collapsed && (
            <p className="mt-2 px-3 pb-1 text-[10px] text-slate-600">
              PayFlow Workspace
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;