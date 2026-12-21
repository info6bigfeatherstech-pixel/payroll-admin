import { useState } from "react";
import {
  Building2,
  Clock,
  CalendarCheck,
  CalendarDays,
  Wallet,
} from "lucide-react";

import { initialSettings } from "../data/settingsData";

const settingsTabs = [
  { id: "company", label: "Company Settings", icon: Building2 },
  { id: "workingHours", label: "Working Hours", icon: Clock },
  { id: "attendance", label: "Attendance", icon: CalendarCheck },
  { id: "leave", label: "Leave Policies", icon: CalendarDays },
  { id: "payroll", label: "Payroll", icon: Wallet },
];

const Settings = () => {
  const [activeTab, setActiveTab] = useState("company");
  const [settings, setSettings] = useState(initialSettings);

  const updateSettings = (section, field, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your company, attendance, leave and payroll preferences.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar Tabs */}
        <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-card">
          <div className="space-y-1">
            {settingsTabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                    activeTab === tab.id
                      ? "bg-primary text-white"
                      : "text-gray-600 hover:bg-gray-100"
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
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-card lg:col-span-3">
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
              onClick={() => alert("Settings saved successfully!")}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
