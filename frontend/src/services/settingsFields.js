import { validZone } from "../utils/companyTime.js";

const percent = { min: 1, max: 100, step: 1, unit: "%" };
const days = { min: 0.25, max: 1, step: 0.25, unit: "days" };

export const timezoneField = { key: "timezone", label: "Company timezone" };
export const attendanceFields = [
  { key: "attendanceFullDayPercent", label: "Full-day threshold", ...percent },
  { key: "attendanceHalfDayPercent", label: "Half-day threshold", ...percent },
  { key: "attendanceShortDayEnabled", label: "Short days", toggle: true },
  { key: "attendanceShortDayPercent", label: "Short-day threshold", ...percent },
  { key: "attendanceShortDayCredit", label: "Short-day credit", ...days },
  { key: "attendanceBreakRule", label: "Break rule", options: ["HALF_SHIFT", "ALWAYS", "NEVER"] },
  { key: "attendanceRepeatPunchMinutes", label: "Repeat punch interval", min: 0, max: 15, step: 1, unit: "minutes" },
  { key: "attendanceSinglePunchStatus", label: "Single punch status", options: ["MISSING_PUNCH", "ABSENT", "HALF_DAY"] },
];
export const leaveFields = [
  { key: "leaveHalfDayEnabled", label: "Half-day leave", toggle: true },
  { key: "leaveShortEnabled", label: "Short leave", toggle: true },
  { key: "leaveHourlyEnabled", label: "Hourly leave", toggle: true },
  { key: "leaveHalfDayCharge", label: "Half-day charge", ...days },
  { key: "leaveShortCharge", label: "Short leave charge", ...days },
  { key: "leaveHourlyMaxHours", label: "Maximum hourly leave", min: 0.5, max: 12, step: "any", unit: "hours" },
];
export const payrollFields = [
  { key: "payrollDayBasis", label: "Payroll day basis", options: ["CALENDAR", "WORKING"] },
];
const editable = [timezoneField, ...attendanceFields, ...leaveFields, ...payrollFields];

export function settingsPatch(current, draft) {
  const changes = {};
  const errors = {};
  for (const { key, min, max, step, options, toggle } of editable) {
    if (!Object.hasOwn(draft, key)) continue;
    let value = draft[key];
    if (key === "timezone") {
      value = String(value ?? "").trim();
      if (value.length > 64 || !validZone(value)) errors[key] = "Enter a valid IANA timezone, such as Europe/Paris.";
    } else if (options || toggle) {
      if (toggle ? typeof value !== "boolean" : !options.includes(value)) errors[key] = "Select a valid option.";
    } else {
      value = typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
      if (!Number.isFinite(value) || value < min || value > max || (step !== "any" && !Number.isInteger(value / step))) {
        errors[key] = "Use " + min + " to " + max + (step === "any" ? "." : " in steps of " + step + ".");
      }
    }
    if (value !== current[key]) changes[key] = value;
  }
  const next = { ...current, ...changes };
  if (next.attendanceHalfDayPercent >= next.attendanceFullDayPercent) {
    errors.attendanceHalfDayPercent ||= "Half-day threshold must be below full-day threshold.";
  }
  if (next.attendanceShortDayPercent >= next.attendanceHalfDayPercent) {
    errors.attendanceShortDayPercent ||= "Short-day threshold must be below half-day threshold.";
  }
  if (next.leaveShortCharge > next.leaveHalfDayCharge) {
    errors.leaveShortCharge ||= "Short leave cannot cost more than half-day leave.";
  }
  return { changes, errors };
}
