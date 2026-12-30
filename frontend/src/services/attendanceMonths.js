import { ROLES } from "../auth/permissions.js";

export const canReadMonths = role => role === ROLES.SUPER_ADMIN || role === ROLES.HR;

export function affectedMonths(from, to = from) {
  if (!from || !to || from > to || Date.parse(to) - Date.parse(from) >= 31 * 86400000) return [];
  const months = [];
  const cursor = new Date(from);
  if (!Number.isFinite(cursor.getTime()) || !Number.isFinite(Date.parse(to))) return [];
  cursor.setUTCDate(1);
  while (cursor.getTime() <= Date.parse(to)) {
    months.push(cursor.toISOString().slice(0, 7));
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return months;
}

export function closedMessage(months) {
  return (months.length === 1 ? "Attendance month " : "Attendance months ") + months.join(", ") +
    (months.length === 1 ? " is" : " are") + " closed. Changes cannot be saved.";
}

export function monthConflict(status, result) {
  if (status !== 409) return;
  const months = result.details?.months;
  if (Array.isArray(months) && months.length && months.every(m => /^\d{4}-(0[1-9]|1[0-2])$/.test(m))) return months;
  return /^Month (\d{4}-\d{2}(?:, \d{4}-\d{2})*) is closed$/.exec(result.message)?.[1].split(", ");
}

export function monthAccess(months, queries) {
  if (!months.length) return { blocked: true };
  if (queries.some(q => q.isFetching || q.isUninitialized)) {
    return { blocked: true, loading: true, message: "Checking attendance month..." };
  }
  const unavailable = { blocked: true, message: "Cannot verify attendance month. Changes are disabled until status is available." };
  if (!queries.length || queries.some(q => q.error || !Array.isArray(q.currentData))) return unavailable;
  const rows = queries.flatMap(q => q.currentData);
  const closed = [];
  for (const month of months) {
    const matches = rows.filter(row => row?.month === month);
    if (matches.length !== 1) return unavailable;
    const { status } = matches[0];
    if (status === "CLOSED") closed.push(month);
    else if (status !== "OPEN" && status !== "READY") return unavailable;
  }
  return closed.length ? { blocked: true, message: closedMessage(closed) } : { blocked: false };
}

export function validMonthText(value, reopen) {
  const length = value.trim().length;
  return (!reopen && !length) || (length >= 5 && length <= 500);
}
