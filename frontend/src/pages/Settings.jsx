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

const settingsTabs = [
  { id: "company", label: "Company Settings", icon: Building2 },
  { id: "departments", label: "Department Management", icon: Building2 },
  { id: "workingHours", label: "Working Hours", icon: Clock },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "leave", label: "Leave Policies", icon: CalendarDays },
  { id: "payroll", label: "Payroll", icon: Wallet },
];

const hrSettingsTabIds = new Set(["departments", "workingHours", "attendance", "payroll"]);

const Settings = () => {
  const { role } = useWorkspace();
  const [activeTab, setActiveTab] = useState("departments");
  const canViewAllSettings = hasPermission(role, PERMISSIONS.SETTINGS_VIEW);
  const visibleSettingsTabs = canViewAllSettings
    ? settingsTabs
    : settingsTabs.filter((tab) => hrSettingsTabIds.has(tab.id));
  const selectedTab = visibleSettingsTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : visibleSettingsTabs[0]?.id || "departments";

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Manage department records and view available settings.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar Tabs */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm">
          <div className="space-y-1">
            {visibleSettingsTabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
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
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm lg:col-span-3">
          {selectedTab === "departments" ? <Departments /> :
            <Unavailable title={settingsTabs.find(tab => tab.id === selectedTab).label} />}
        </div>
      </div>
    </div>
  );
};

export default Settings;
