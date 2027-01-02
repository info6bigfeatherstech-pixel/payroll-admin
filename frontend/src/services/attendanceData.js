import { checkout, dailyTotals, leaveLabel } from "./attendanceRecords.js";
export { officeDate } from "../utils/companyTime.js";

function offsetDate(date, offset) {
  const day = new Date(date);
  day.setUTCDate(day.getUTCDate() + offset);
  return day.toISOString().slice(0, 10);
}

export function weekStart(today, previous) {
  const weekday = (new Date(today).getUTCDay() + 6) % 7;
  return offsetDate(today, -weekday - (previous ? 7 : 0));
}

export function weekDates(monday) {
  return Array.from({ length: 7 }, (_, i) => offsetDate(monday, i));
}

export function weeklyCounts(summariesByDay) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return summariesByDay.map((rows, index) => {
    const totals = dailyTotals(rows);
    return {
      day: labels[index],
      present: totals.presentDays,
      shortDay: totals.SHORT_DAY,
      absent: totals.ABSENT,
      leave: totals.LEAVE,
      inProgress: totals.IN_PROGRESS,
      missingPunch: totals.MISSING_PUNCH,
      holiday: totals.HOLIDAY,
      weeklyOff: totals.WEEKLY_OFF,
    };
  });
}

export function formatDay(record) {
  const label = record.status.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase());
  const minutes = record.workedMinutes;
  return {
    id: record.id,
    date: record.date,
    status: record.status === "PRESENT" && record.lateMinutes > 0 ? "Late" : label,
    ...(leaveLabel(record) && { leave: leaveLabel(record) }),
    checkIn: record.checkInTime,
    checkOut: checkout(record),
    lastPunchTime: record.lastPunchTime,
    isFinalized: record.isFinalized,
    workingHours: minutes == null ? "--" : `${Math.floor(minutes / 60)}h ${minutes % 60}m`,
  };
}
