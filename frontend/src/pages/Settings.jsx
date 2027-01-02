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
  { id: "workingHours", icon: CalendarClock, label: "Working Hours" },
  { id: "attendance", icon: Clock3, label: "Attendance" },
  { id: "leave", icon: CalendarDays, label: "Leave Policies" },
  { id: "payroll", icon: Wallet, label: "Payroll" },
];

const Settings = () => {
  const { role } = useWorkspace();
  const [selectedTab, setActiveTab] = useState("company");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const canEdit = hasPermission(role, PERMISSIONS.SETTINGS_EDIT);
  if (!hasPermission(role, PERMISSIONS.SETTINGS_VIEW)) return null;

  function selectTab(id) {
    if (saving || id === selectedTab) return;
    if (dirty && !window.confirm("Discard your unsaved settings and switch tabs?")) return;
    setDirty(false);
    setActiveTab(id);
  }

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader icon={Settings2} section="Administration" title="Settings"
        description={canEdit ? "Manage your company profile, teams, schedules and workplace policies." :
          "Read-only access. Contact HR or an administrator to change these settings."} />
      <nav aria-label="Settings" className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-sm sm:grid-cols-3 xl:flex">
        {settingsTabs.map(({ id, icon: Icon, label }) =>
          <button key={id} type="button" aria-pressed={id === selectedTab} disabled={saving}
            onClick={() => selectTab(id)}
            className={"flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold transition-colors sm:text-sm " +
              (id === selectedTab ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm" :
                "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]")}>
            <Icon size={17} className="shrink-0" aria-hidden="true" />{label}
          </button>)}
      </nav>
      <div className="settings-content min-w-0 space-y-5">
        {selectedTab === "departments" && hasPermission(role, PERMISSIONS.EMPLOYEES_VIEW) ? <Organization /> :
          selectedTab === "workingHours" && hasPermission(role, PERMISSIONS.SHIFTS_VIEW) ? <Shifts /> :
          <CompanySettings key={selectedTab} tab={selectedTab} onDirty={setDirty} onSaving={setSaving} />}
        {selectedTab === "leave" && canEdit && hasPermission(role, PERMISSIONS.LEAVES_POLICY_MANAGE) && <LeaveTypes />}
      </div>
    </div>
  );
};

export default Settings;
