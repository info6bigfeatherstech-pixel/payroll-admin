import WorkspacePicker from "../components/WorkspacePicker";
import PageHeader from "../components/PageHeader";
import { useState } from "react";
import { Settings2 } from "lucide-react";

import Unavailable from "../components/Unavailable";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import Organization from "./Organization";
import Shifts from "./Shifts";
import { LeaveTypes } from "../components/leaves/LeaveSettings";

const settingsTabs = [
  { id: "company", label: "Company Settings" },
  { id: "departments", label: "Organization" },
  { id: "workingHours", label: "Working Hours", permission: PERMISSIONS.SHIFTS_VIEW },
  { id: "attendance", label: "Attendance" },
  { id: "leave", label: "Leave Policies", permission: PERMISSIONS.LEAVES_POLICY_MANAGE },
  { id: "payroll", label: "Payroll" },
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
    <div className="space-y-4">
      <PageHeader icon={Settings2} section="Administration" title="Settings"
        description="Manage departments, designations, shift hours and leave types." />
      <WorkspacePicker label="Settings" items={visibleSettingsTabs.map(tab => tab.label)}
        active={visibleSettingsTabs.findIndex(tab => tab.id === selectedTab)}
        onChange={index => setActiveTab(visibleSettingsTabs[index].id)} />
      <div className="settings-content min-w-0">
          {selectedTab === "departments" ? <Organization /> :
            selectedTab === "workingHours" ? <Shifts /> :
            selectedTab === "leave" ? <LeaveTypes /> :
            <Unavailable title={settingsTabs.find(tab => tab.id === selectedTab).label} />}
      </div>
    </div>
  );
};

export default Settings;
