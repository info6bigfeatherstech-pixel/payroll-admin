import { checkout, leaveLabel } from "./attendanceRecords.js";
export function officeDate() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" }).format(new Date());
}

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

export function weeklyCounts(dates, records) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const days = dates.map((date, i) => ({ day: labels[i], present: 0, absent: 0, leave: 0 }));
  for (const record of records) {
    const day = days[dates.indexOf(record.date)];
    if (!day) continue;
    if (record.status === "PRESENT") day.present++;
    if (record.status === "HALF_DAY") day.present += 0.5;
    if (record.status === "LEAVE") day.leave++;
    if (record.status === "ABSENT") day.absent++;
  }
  return days;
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
