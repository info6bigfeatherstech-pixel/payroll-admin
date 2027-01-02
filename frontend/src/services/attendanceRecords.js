import { companyStamp, localInstant } from "../utils/companyTime.js";

export const statuses = ["PRESENT", "ABSENT", "HALF_DAY", "SHORT_DAY", "LEAVE", "WEEKLY_OFF", "HOLIDAY", "MISSING_PUNCH", "IN_PROGRESS"];

export const leaveDays = summary => summary.leaveDays ?? summary.counts?.LEAVE ?? 0;

export function leaveLabel(row) {
  if (row.leaveDayPart === "FIRST_HALF") return "First half leave";
  if (row.leaveDayPart === "SECOND_HALF") return "Second half leave";
  if (row.leaveDayPart === "FULL" || row.status === "LEAVE") return "Full day leave";
  return row.leaveRequestId ? "Approved leave" : "";
}

export function dailyTotals(rows) {
  const result = { total: 0, presentDays: 0, late: 0, finalizedDays: 0, pendingDays: 0, workedMinutes: 0, lateMinutes: 0, ...Object.fromEntries(statuses.map(key => [key, 0])) };
  for (const row of rows) {
    result.total += row.totalDays;
    result.late += row.lateDays;
    for (const key of ["presentDays", "finalizedDays", "pendingDays", "workedMinutes", "lateMinutes"]) {
      result[key] += row[key] ?? 0;
    }
    for (const key of statuses) result[key] += key === "LEAVE" ? leaveDays(row) : row.counts[key] ?? 0;
  }
  return result;
}

export function manualBody(employeeCode, date, time, timezone, now = Date.now()) {
  const punchedAt = localInstant(date, time, timezone);
  if (!employeeCode || !Number.isFinite(Date.parse(punchedAt))) throw new Error("Choose an employee, date and time.");
  if (Date.parse(punchedAt) > now) throw new Error("Punch time cannot be in the future.");
  return { employeeCode, punchedAt, method: "MANUAL", source: "MANUAL" };
}

export function calculationBody({ from, to, employeeId, departmentId }, today) {
  if (!from || !to || from > to || to > today) throw new Error("Choose a valid date range ending today or earlier.");
  if (Date.parse(to) - Date.parse(from) >= 31 * 86400000) throw new Error("Calculate up to 31 days at a time.");
  if (employeeId && departmentId) throw new Error("Choose an employee or a department.");
  return { from, to, ...(employeeId && { employeeId }), ...(departmentId && { departmentId }) };
}

export const label = value => value?.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, c => c.toUpperCase()) || "--";
export const duration = minutes => minutes == null ? "--" : Math.floor(minutes / 60) + "h " + minutes % 60 + "m";
export const punchTime = (row, timezone) => companyStamp(row.punchedAt, timezone, { timeStyle: "medium" });

export const checkout = row => row.isFinalized === false ? "Pending" : row.checkOutTime;
export const phase = row => row.isFinalized == null ? "--" : row.isFinalized ? "Finalized" : "Running";
export const shiftEnd = (row, timezone) => row.shiftEndsAt ? companyStamp(row.shiftEndsAt, timezone) : "--";

export function csvText(rows, punches, timezone) {
  const header = ["Employee", "Code", "Shift", ...(punches ?
    ["Office date", "Time (" + timezone + ")", "Shift date", "Method", "Source", "Punch status"] :
    ["Department", "Date", "Status", "Check in (" + timezone + ")", "Last Punch (" + timezone + ")", "Check out (" + timezone + ")", "Shift End Time (" + timezone + ")", "Finalized Status", "Worked minutes", "Scheduled minutes", "Late minutes", "Early leave minutes", "Punches", "Approved leave", "Leave request ID"])];
  const values = rows.map(r => [r.employee?.fullName, r.employee?.employeeCode, r.shift?.name, ...(punches ?
    [r.officeDate, punchTime(r, timezone), r.shiftDate, label(r.method), label(r.source), r.isIgnored ? "Ignored" : "Active"] :
    [r.employee?.department?.name, r.date, label(r.status), r.checkInTime, r.lastPunchTime, checkout(r), shiftEnd(r, timezone), phase(r), r.workedMinutes, r.scheduledMinutes, r.lateMinutes, r.earlyLeaveMinutes, r.punchCount, leaveLabel(r), r.leaveRequestId])]);
  return csvRows(header, values);
}

export function csvRows(header, values) {
  const quote = value => {
    const text = String(value ?? "").replaceAll('"', '""');
    return '"' + (/^\s*[=+@-]/.test(text) ? "'" : "") + text + '"';
  };
  return [header, ...values].map(row => row.map(quote).join(",")).join("\r\n");
}

export function filterRecords(rows, query, filter, punches = false, punchStatus = "") {
  const term = query.trim().toLowerCase();
  return rows.filter(row => {
    if (punches && punchStatus && Boolean(row.isIgnored) !== (punchStatus === "ignored")) return false;
    const matches = !term || [row.employee?.fullName, row.employee?.employeeCode, row.employee?.department?.name, row.shift?.name]
      .some(value => value?.toLowerCase().includes(term));
    if (!filter) return matches;
    if (!punches && filter === "WITH_LEAVE") return matches && !!leaveLabel(row);
    if (filter === "LATE") return matches && row.lateMinutes > 0;
    return matches && filter === (punches ? row.source : row.status);
  });
}

export function punchShift(row, timezone) {
  const date = row.shiftDate || row.officeDate;
  const shift = row.shift;
  const to = shift?.crossesMidnight
    ? new Date(Date.parse(date) + 86400000).toISOString().slice(0, 10)
    : date;
  return {
    date, to,
    employeeId: row.employeeId ?? row.employee?.id,
    shiftId: row.shiftId ?? shift?.id,
    startsAt: shift?.startTime ? Date.parse(localInstant(date, shift.startTime, timezone)) : null,
    endsAt: shift?.endTime ? Date.parse(localInstant(to, shift.endTime, timezone)) : null,
  };
}

export function matchesPunchShift(item, scope) {
  return Boolean(scope.employeeId) && (item.employeeId ?? item.employee?.id) === scope.employeeId
    && (item.shiftDate || item.officeDate) === scope.date
    && (item.shiftId ?? item.shift?.id) === scope.shiftId;
}

// Readers provide timestamps only. Keep every scan visible, including repeats.
export function punchHistory(entries, finalized = false, shift, timezone) {
  const events = [...entries].sort((a, b) => Date.parse(a.punchedAt) - Date.parse(b.punchedAt))
    .map(entry => ({ ...entry, title: label(entry.type || "PUNCH") }));
  const scans = [];
  for (const event of events) {
    const previous = scans.at(-1);
    if (previous && Date.parse(event.punchedAt) - Date.parse(previous.punchedAt) < 60000) {
      event.kind = "repeat";
      event.title = "Repeat scan";
    } else {
      scans.push(event);
    }
  }
  const first = scans.shift();
  if (first) Object.assign(first, { kind: "in", title: "Office check-in" });

  // Reserve the last scan before pairing breaks, even when a return is missing.
  const closed = finalized || entries.some(entry => entry.type === "CHECK_OUT");
  if (closed && scans.length) Object.assign(scans.pop(), { kind: "out", title: "Day End" });

  let breakMinutes = 0;
  let completed = 0;
  for (let i = 0; i < scans.length; i += 2) {
    const start = scans[i];
    const end = scans[i + 1];
    const name = (!shift || shift.code === "GENERAL") && punchTime(start, timezone).startsWith("13:") ? "Lunch break" : "Break";
    start.kind = "break";
    start.title = name + " start";
    if (!end) {
      start.title += closed ? " (break end missing)" : " (in progress)";
      continue;
    }
    const minutes = Math.floor((Date.parse(end.punchedAt) - Date.parse(start.punchedAt)) / 60000);
    end.kind = "return";
    end.breakMinutes = minutes;
    end.title = name + " end (" + duration(minutes) + ")";
    breakMinutes += minutes;
    completed++;
  }
  return { events, breaks: Math.ceil(scans.length / 2), completed, breakMinutes };
}
