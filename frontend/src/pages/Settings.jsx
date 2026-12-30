import PageHeader from "../components/PageHeader";
import { useState } from "react";
import { Settings2, Building2, Network, CalendarClock, Clock3, CalendarDays, Wallet } from "lucide-react";

import CompanySettings from "../components/CompanySettings";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import Organization from "./Organization";
import Shifts from "./Shifts";
import { LeaveTypes } from "../components/leaves/LeaveSettings";

const settingsTabs = [
  { id: "company", icon: Building2, label: "Company Settings" },
  { id: "departments", icon: Network, label: "Organization" },
  { id: "workingHours", icon: CalendarClock, label: "Working Hours", permission: PERMISSIONS.SHIFTS_VIEW },
  { id: "attendance", icon: Clock3, label: "Attendance" },
  { id: "leave", icon: CalendarDays, label: "Leave Policies", permission: PERMISSIONS.LEAVES_POLICY_MANAGE },
  { id: "payroll", icon: Wallet, label: "Payroll" },
];

const hrSettingsTabIds = new Set(["departments", "attendance", "payroll"]);

const Settings = () => {
  const { role } = useWorkspace();
  const [activeTab, setActiveTab] = useState("company");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const canViewAllSettings = hasPermission(role, PERMISSIONS.SETTINGS_VIEW);
  const visibleSettingsTabs = settingsTabs.filter(tab => tab.permission
    ? hasPermission(role, tab.permission)
    : canViewAllSettings || hrSettingsTabIds.has(tab.id));
  const selectedTab = visibleSettingsTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : visibleSettingsTabs[0]?.id || "departments";

  function selectTab(id) {
    if (saving || id === selectedTab) return;
    if (dirty && !window.confirm("Discard your unsaved settings and switch tabs?")) return;
    setDirty(false);
    setActiveTab(id);
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader icon={Settings2} section="Administration" title="Settings"
        description="Manage your company profile, teams, schedules and workplace policies." />
      <nav aria-label="Settings" className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-sm sm:grid-cols-3 xl:flex">
        {visibleSettingsTabs.map(({ id, icon: Icon, label }) =>
          <button key={id} type="button" aria-pressed={id === selectedTab} disabled={saving}
            onClick={() => selectTab(id)}
            className={"flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-colors sm:text-sm " +
              (id === selectedTab ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm" :
                "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]")}>
            <Icon size={17} className="shrink-0" aria-hidden="true" />{label}
          </button>)}
      </nav>
      <div className="settings-content min-w-0 space-y-5">
        {selectedTab === "departments" ? <Organization /> :
          selectedTab === "workingHours" ? <Shifts /> :
          <CompanySettings key={selectedTab} tab={selectedTab} onDirty={setDirty} onSaving={setSaving} />}
        {selectedTab === "leave" && <LeaveTypes />}
      </div>
    </div>
  );
};

export default Settings;
