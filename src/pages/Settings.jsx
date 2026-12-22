import { useEffect, useState } from "react";
import {
  Building2,
  Clock,
  CalendarCheck,
  CalendarDays,
  Wallet,
} from "lucide-react";

import { initialSettings } from "../data/settingsData";
import { useWorkspace } from "../context/WorkspaceContext";

const settingsTabs = [
  { id: "company", label: "Company Settings", icon: Building2 },
  { id: "departments", label: "Departments", icon: Building2 },
  { id: "workingHours", label: "Working Hours", icon: Clock },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "leave", label: "Leave Policies", icon: CalendarDays },
  { id: "payroll", label: "Payroll", icon: Wallet },
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState("company");
  const [settings, setSettings] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("payroll.settings")) || initialSettings;
    } catch {
      return initialSettings;
    }
  });
  const [saved, setSaved] = useState(false);
  const { departments, setDepartments, employees } = useWorkspace();
  const [newDepartment, setNewDepartment] = useState("");
  const [departmentMessage, setDepartmentMessage] = useState("");

  const addDepartment = (event) => {
    event.preventDefault();
    const name = newDepartment.trim();
    if (!name) return;
    if (departments.some((department) => department.toLowerCase() === name.toLowerCase())) {
      setDepartmentMessage("That department already exists.");
      return;
    }
    setDepartments((current) => [...current, name]);
    setNewDepartment("");
    setDepartmentMessage(`${name} added.`);
  };

  const removeDepartment = (name) => {
    if (employeesInDepartment(name)) {
      setDepartmentMessage(`Move employees out of ${name} before removing it.`);
      return;
    }
    setDepartments((current) => current.filter((department) => department !== name));
    setDepartmentMessage(`${name} removed.`);
  };

  const employeesInDepartment = (name) => employees.some((employee) => employee.department === name);

  useEffect(() => {
    try {
      window.localStorage.setItem("payroll.settings", JSON.stringify(settings));
    } catch {
      // Settings remain available in memory when browser storage is unavailable.
    }
  }, [settings]);

  const updateSettings = (section, field, value) => {
    setSaved(false);
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Manage your company, attendance, leave and payroll preferences.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar Tabs */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm">
          <div className="space-y-1">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                    activeTab === tab.id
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
          {activeTab === "company" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Company Information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Update your basic company details.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Company Name
                  </label>
                  <input
                    value={settings.company.companyName}
                    onChange={(e) =>
                      updateSettings("company", "companyName", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Company Email
                  </label>
                  <input
                    type="email"
                    value={settings.company.email}
                    onChange={(e) =>
                      updateSettings("company", "email", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    value={settings.company.phone}
                    onChange={(e) =>
                      updateSettings("company", "phone", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <input
                    value={settings.company.address}
                    onChange={(e) =>
                      updateSettings("company", "address", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "departments" && (
            <section>
              <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Departments</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Manage the departments available in employee forms and filters.</p>
              <form onSubmit={addDepartment} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <input
                  value={newDepartment}
                  onChange={(event) => setNewDepartment(event.target.value)}
                  placeholder="Department name"
                  aria-label="Department name"
                  className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                />
                <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-primary-hover)]">Add Department</button>
              </form>
              {departmentMessage && <p role="status" className="mt-3 text-sm text-[var(--color-text-secondary)]">{departmentMessage}</p>}
              <ul className="mt-6 divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)]">
                {departments.map((department) => (
                  <li key={department} className="flex items-center justify-between gap-4 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">{department}</p>
                      <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{employees.filter((employee) => employee.department === department).length} employees</p>
                    </div>
                    <button type="button" onClick={() => removeDepartment(department)} className="rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)]">Remove</button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {activeTab === "workingHours" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Working Hours
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure office timings and weekly working days.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Office Start Time
                  </label>
                  <input
                    type="time"
                    value={settings.workingHours.officeStart}
                    onChange={(e) =>
                      updateSettings(
                        "workingHours",
                        "officeStart",
                        e.target.value,
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Office End Time
                  </label>
                  <input
                    type="time"
                    value={settings.workingHours.officeEnd}
                    onChange={(e) =>
                      updateSettings(
                        "workingHours",
                        "officeEnd",
                        e.target.value,
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Break Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.workingHours.breakDuration}
                    onChange={(e) =>
                      updateSettings(
                        "workingHours",
                        "breakDuration",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="mt-7">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  Working Days
                </h3>

                <div className="flex flex-wrap gap-3">
                  {[
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ].map((day) => {
                    const isSelected =
                      settings.workingHours.workingDays.includes(day);

                    return (
                      <label
                        key={day}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-gray-200 text-gray-600"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            const updatedDays = e.target.checked
                              ? [...settings.workingHours.workingDays, day]
                              : settings.workingHours.workingDays.filter(
                                  (item) => item !== day,
                                );

                            updateSettings(
                              "workingHours",
                              "workingDays",
                              updatedDays,
                            );
                          }}
                          className="accent-current"
                        />
                        {day}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "attendance" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Attendance Settings
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure attendance rules and late arrival policies.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Grace Period (Minutes)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.attendance.gracePeriod}
                    onChange={(e) =>
                      updateSettings(
                        "attendance",
                        "gracePeriod",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Extra time allowed after office start time.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Late Marking Time
                  </label>
                  <input
                    type="time"
                    value={settings.attendance.lateAfter}
                    onChange={(e) =>
                      updateSettings("attendance", "lateAfter", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Half Day After
                  </label>
                  <input
                    type="time"
                    value={settings.attendance.halfDayAfter}
                    onChange={(e) =>
                      updateSettings(
                        "attendance",
                        "halfDayAfter",
                        e.target.value,
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Office latitude</label>
                  <input type="number" step="any" value={settings.attendance.officeLatitude ?? ""} onChange={(e) => updateSettings("attendance", "officeLatitude", e.target.value)} placeholder="e.g. 28.6139" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Office longitude</label>
                  <input type="number" step="any" value={settings.attendance.officeLongitude ?? ""} onChange={(e) => updateSettings("attendance", "officeLongitude", e.target.value)} placeholder="e.g. 77.2090" className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Allowed check-in radius (meters)</label>
                  <input type="number" min="25" value={settings.attendance.locationRadiusMeters ?? 200} onChange={(e) => updateSettings("attendance", "locationRadiusMeters", Math.max(25, Number(e.target.value)))} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary" />
                  <p className="mt-1 text-xs text-gray-500">Set office coordinates to enforce the location radius. If blank, GPS is recorded and location review is pending.</p>
                </div>
              </div>

              <div className="mt-7 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                      Allow Manual Attendance
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Allow authorized administrators to add or correct
                      attendance manually.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={settings.attendance.allowManualAttendance}
                    onChange={(e) =>
                      updateSettings(
                        "attendance",
                        "allowManualAttendance",
                        e.target.checked,
                      )
                    }
                    className="h-5 w-5 accent-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "leave" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Leave Policies
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure annual leave allowances for employees.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Casual Leave (Days / Year)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.leave.casualLeave}
                    onChange={(e) =>
                      updateSettings(
                        "leave",
                        "casualLeave",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Sick Leave (Days / Year)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.leave.sickLeave}
                    onChange={(e) =>
                      updateSettings(
                        "leave",
                        "sickLeave",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Earned Leave (Days / Year)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.leave.earnedLeave}
                    onChange={(e) =>
                      updateSettings(
                        "leave",
                        "earnedLeave",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="mt-7 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">
                      Allow Leave Carry Forward
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Allow unused eligible leave days to move to the next year.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={settings.leave.allowCarryForward}
                    onChange={(e) =>
                      updateSettings(
                        "leave",
                        "allowCarryForward",
                        e.target.checked,
                      )
                    }
                    className="h-5 w-5 accent-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "payroll" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Payroll Settings
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure salary processing and payment preferences.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Salary Cycle
                  </label>
                  <select
                    value={settings.payroll.salaryCycle}
                    onChange={(e) =>
                      updateSettings("payroll", "salaryCycle", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Bi-Weekly">Bi-Weekly</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Salary Payment Date
                  </label>
                  <select
                    value={settings.payroll.paymentDate}
                    onChange={(e) =>
                      updateSettings(
                        "payroll",
                        "paymentDate",
                        Number(e.target.value),
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  >
                    {Array.from({ length: 28 }, (_, index) => index + 1).map(
                      (day) => (
                        <option key={day} value={day}>
                          {day}
                          {day === 1
                            ? "st"
                            : day === 2
                              ? "nd"
                              : day === 3
                                ? "rd"
                                : "th"}{" "}
                          of every month
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Currency
                  </label>
                  <select
                    value={settings.payroll.currency}
                    onChange={(e) =>
                      updateSettings("payroll", "currency", e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-primary"
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                  </select>
                </div>
              </div>

              <div className="mt-7 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <h3 className="text-sm font-semibold text-blue-800">
                  Payroll Information
                </h3>
                <p className="mt-1 text-sm text-blue-700">
                  Salary processing will follow the selected payroll cycle and
                  payment date. These preferences will be applied when payroll
                  functionality is connected.
                </p>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-8 flex justify-end border-t border-gray-100 pt-5">
            <button
              onClick={() => setSaved(true)}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Save Changes
            </button>
          </div>
          {saved && <p role="status" className="mt-3 text-right text-xs font-medium text-[var(--color-success)]">Settings saved.</p>}
        </div>
      </div>
    </div>
  );
};

export default Settings;
