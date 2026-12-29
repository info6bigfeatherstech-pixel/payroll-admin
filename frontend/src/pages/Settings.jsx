import { useState } from "react";
import {
  Building2,
  Clock,
  CalendarCheck,
  CalendarDays,
  Wallet,
} from "lucide-react";

import Unavailable from "../components/Unavailable";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import Departments from "./Departments";
import Shifts from "./Shifts";
import { LeaveTypes } from "../components/leaves/LeaveSettings";

const settingsTabs = [
  { id: "company", label: "Company Settings", icon: Building2 },
  { id: "departments", label: "Department Management", icon: Building2 },
  { id: "workingHours", label: "Working Hours", icon: Clock, permission: PERMISSIONS.SHIFTS_VIEW },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "leave", label: "Leave Policies", icon: CalendarDays, permission: PERMISSIONS.LEAVES_POLICY_MANAGE },
  { id: "payroll", label: "Payroll", icon: Wallet },
];

const hrSettingsTabIds = new Set(["departments", "attendance", "payroll"]);

const Settings = () => {
  const { role } = useWorkspace();
  const [activeTab, setActiveTab] = useState("departments");
  const canViewAllSettings = hasPermission(role, PERMISSIONS.SETTINGS_VIEW);
  const visibleSettingsTabs = settingsTabs.filter(tab => tab.permission
    ? hasPermission(role, tab.permission)
    : canViewAllSettings || hrSettingsTabIds.has(tab.id));
  const selectedTab = visibleSettingsTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : visibleSettingsTabs[0]?.id || "departments";

  return (
    <div className="space-y-4 sm:space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Manage departments, shift hours and leave types.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-4 xl:gap-6">
        {/* Sidebar Tabs */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm">
          <div className="flex flex-wrap gap-1 xl:flex-col">
            {visibleSettingsTabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  aria-pressed={selectedTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 xl:w-full xl:py-3 text-left text-sm font-medium transition ${
                    selectedTab === tab.id
                      ? "bg-[var(--color-primary)] text-[var(--color-accent)]"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Settings Content */}
        <div className="min-w-0 xl:col-span-3">
          {selectedTab === "departments" ? <Departments /> :
            selectedTab === "workingHours" ? <Shifts /> :
            selectedTab === "leave" ? <LeaveTypes /> :
            <Unavailable title={settingsTabs.find(tab => tab.id === selectedTab).label} />}
        </div>
      </div>
    </div>
  );
};

export default Settings;
