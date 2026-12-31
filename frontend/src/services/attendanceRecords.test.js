import test from "node:test";
import assert from "node:assert/strict";
import { statuses, matchesPunchShift, punchShift, punchHistory, filterRecords, calculationBody, csvText, dailyTotals, manualBody, punchTime } from "./attendanceRecords.js";
import { hasPermission, ROLES, PERMISSIONS } from "../auth/permissions.js";

const zone = "Asia/Kolkata";

test("manual entry sends office time with timezone and rejects future punches", () => {
  const now = Date.parse("2026-12-28T04:30:00Z");
  const body = manualBody("EMP1", "2026-12-28", "10:00", zone, now);
  assert.deepEqual(body, { employeeCode: "EMP1", method: "MANUAL", source: "MANUAL", punchedAt: "2026-12-28T04:30:00.000Z" });
  assert.equal(punchTime(body, zone), "10:00:00");
  assert.throws(() => manualBody("EMP1", "2026-12-28", "10:01", zone, now), /future/);
});

test("calculation allows 31 inclusive dates and one optional scope", () => {
  const today = "2026-12-31";
  const range = { from: "2026-12-01", to: today };
  for (const scope of [{}, { employeeId: "E" }, { departmentId: "D" }]) {
    const body = { ...range, ...scope };
    assert.deepEqual(calculationBody(body, today), body);
  }
  assert.throws(() => calculationBody({ ...range, from: "2026-11-30" }, today), /31/);
  assert.throws(() => calculationBody({ ...range, to: "2027-01-01" }, today), /earlier/);
  assert.throws(() => calculationBody({ ...range, employeeId: "E", departmentId: "D" }, today), /department/);
});

test("late arrivals overlap attendance statuses without increasing total", () => {
  const totals = dailyTotals([
    { totalDays: 1, lateDays: 1, counts: { PRESENT: 1 } },
    { totalDays: 1, lateDays: 0, counts: { HALF_DAY: 1 } },
    { totalDays: 0, lateDays: 0, counts: {} },
  ]);
  assert.equal(totals.total, 2);
  assert.equal(totals.late, 1);
  assert.equal(totals.PRESENT, 1);
  assert.equal(totals.HALF_DAY, 1);
  assert.equal(totals.ABSENT, 0);
});

test("CSV flattens employee details and escapes formulas and quotes", () => {
  const csv = csvText([{ employee: { fullName: '=Name, "A"' }, status: "IN_PROGRESS" }], false, zone);
  assert.ok(csv.includes(`"'=Name, ""A"""`));
  assert.ok(csv.includes("In Progress"));
});

test("only admin and HR can write, managers can view, employees use self history", () => {
  for (const role of Object.values(ROLES)) {
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_VIEW), [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER].includes(role));
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_EXPORT), role === ROLES.SUPER_ADMIN);
    assert.equal(hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_ATTENDANCE_VIEW), [ROLES.SUPER_ADMIN, ROLES.MANAGER, ROLES.TEAM_LEAD, ROLES.EMPLOYEE].includes(role));
    assert.equal(hasPermission(role, PERMISSIONS.ATTENDANCE_CREATE), [ROLES.SUPER_ADMIN, ROLES.HR].includes(role));
  }
});

test("attendance search and export share filters without generating fallback rows", () => {
  const row = { employee: { employeeCode: "A1" }, status: "PRESENT", lateMinutes: 3 };
  assert.deepEqual(filterRecords([row], " a1 ", "LATE"), [row]);
  assert.deepEqual(filterRecords([row], "", "ABSENT"), []);
  assert.deepEqual(filterRecords([], "", ""), []);
});

test("pending weekly off keeps the last punch separate from checkout across midnight", () => {
  const row = { status: "WEEKLY_OFF", lastPunchTime: "23:10", checkOutTime: "23:10",
    isFinalized: false, shiftEndsAt: "2026-12-29T00:30:00Z" };
  assert.match(csvText([row], false, zone), /"23:10","Pending","29 Dec 2026, 06:00","Running"/);
  assert.match(csvText([{ ...row, isFinalized: true }], false, zone), /"23:10","23:10","29 Dec 2026, 06:00","Finalized"/);
  assert.doesNotMatch(csvText([], true, zone), /Finalized Status/);
});

test("summary uses backend totals independently of daily statuses", () => {
  const result = dailyTotals([
    { totalDays: 2, lateDays: 1, counts: { WEEKLY_OFF: 2 }, finalizedDays: 1, pendingDays: 1, workedMinutes: 330, lateMinutes: 5 },
    { totalDays: 1, lateDays: 0, counts: { PRESENT: 1 }, finalizedDays: 1, pendingDays: 0, workedMinutes: 420, lateMinutes: 0 },
  ]);
  assert.equal(result.pendingDays, 1);
  assert.equal(result.finalizedDays, 2);
  assert.equal(result.workedMinutes, 750);
  assert.equal(result.lateMinutes, 5);
});

test("history keeps repeat scans and pairs only completed breaks", () => {
  const scans = ["13:20:00", "09:00:00", "09:00:20", "13:00:00", "15:00:00", "15:10:00", "18:00:00"]
    .map(time => ({ punchedAt: "2026-12-29T" + time + "+05:30" }));
  const result = punchHistory(scans, true, undefined, zone);
  assert.deepEqual(result.events.filter(event => event.title.includes("end (") || event.title === "Office check-in").map(event => punchTime(event, zone)), ["09:00:00", "13:20:00", "15:10:00"]);
  assert.equal(result.events.length, 7);
  assert.equal(result.events[1].title, "Repeat scan");
  assert.equal(result.breaks, 2);
  assert.equal(result.breakMinutes, 30);
  assert.equal(punchHistory(scans.slice(1, 4), false, undefined, zone).completed, 0);
});

test("day end takes priority over an unpaired afternoon break", () => {
  const punches = ["09:00", "11:00", "11:10", "13:00", "13:50", "16:00", "18:00"]
    .map(time => ({ punchedAt: "2026-12-29T" + time + ":00+05:30" }));
  const open = punchHistory(punches.slice(0, 6), false, undefined, zone);
  assert.equal(open.events.at(-1).title, "Break start (in progress)");
  const result = punchHistory(punches, true, undefined, zone);
  assert.deepEqual(result.events.map(event => event.title), [
    "Office check-in", "Break start", "Break end (0h 10m)", "Lunch break start",
    "Lunch break end (0h 50m)", "Break start (break end missing)", "Day End",
  ]);
  assert.equal(result.breaks, 3);
  assert.equal(result.completed, 2);
  assert.equal(result.breakMinutes, 60);
  punches[6].type = "CHECK_OUT";
  assert.deepEqual(punchHistory(punches, false, undefined, zone), punchHistory(punches, true, undefined, zone));
  assert.equal(punchHistory([], true).breaks, 0);
  assert.equal(punchHistory(punches.slice(0, 1), true).events[0].title, "Office check-in");
});

test("an IN_PROGRESS attendance timeline keeps LATEST open until finalization", () => {
  const punchTimeline = ["04:02", "04:03", "04:20", "08:00", "08:20", "12:08"].map((time, index) => ({
    punchedAt: "2026-12-28T" + time + ":00.000Z",
    type: ["CHECK_IN", "MIDDLE", "MIDDLE", "MIDDLE", "MIDDLE", "LATEST"][index],
  }));
  const open = punchHistory(punchTimeline, false, undefined, zone);
  assert.deepEqual(open.events.map(event => event.title), [
    "Office check-in", "Break start", "Break end (0h 17m)", "Lunch break start",
    "Lunch break end (0h 20m)", "Break start (in progress)",
  ]);
  assert.equal(open.breaks, 3);
  assert.equal(open.completed, 2);
  assert.equal(open.breakMinutes, 37);
  const closed = punchHistory(punchTimeline, true, undefined, zone);
  assert.equal(closed.events.at(-1).title, "Day End");
  assert.equal(closed.breaks, 2);
  assert.equal(closed.breakMinutes, 37);
});

test("overnight log follows shift date across midnight and isolates assignments", () => {
  const row = { employeeId: "a", shiftDate: "2026-12-31", officeDate: "2027-01-01",
    shift: { id: "night", startTime: "22:00", endTime: "06:00", crossesMidnight: true } };
  const scope = punchShift(row, zone);
  assert.equal(scope.to, "2027-01-01");
  assert.equal(scope.endsAt, Date.parse("2027-01-01T00:30:00Z"));
  assert.ok(matchesPunchShift(row, scope));
  assert.ok(matchesPunchShift({ ...row, officeDate: "2026-12-31" }, scope));
  assert.ok(!matchesPunchShift({ ...row, shiftDate: "2027-01-01" }, scope));
  assert.ok(!matchesPunchShift({ ...row, employeeId: "b" }, scope));
  assert.ok(!matchesPunchShift({ ...row, shiftId: "day" }, scope));
  const entries = ["2026-12-31T22:00", "2026-12-31T23:55", "2027-01-01T00:15", "2027-01-01T06:00"]
    .map(time => ({ punchedAt: time + ":00+05:30" }));
  const history = punchHistory(entries, true, row.shift, zone);
  assert.equal(history.breakMinutes, 20);
  assert.equal(history.events.at(-1).title, "Day End");
});

test("different shifts use their own closing times and lunch labels", () => {
  const date = "2026-12-29";
  const general = { code: "GENERAL", endTime: "18:30" };
  const evening = { code: "EVENING", endTime: "21:00" };
  const now = Date.parse(date + "T19:00:00+05:30");
  const entries = ["12:45", "13:15", "13:30", "18:30"].map(time => ({ punchedAt: date + "T" + time + ":00+05:30" }));
  const history = shift => punchHistory(entries, now >= punchShift({ shift, shiftDate: date }, zone).endsAt, shift, zone);
  assert.equal(history(general).events[1].title, "Lunch break start");
  assert.equal(history(evening).events[1].title, "Break start");
  assert.equal(history(general).events.at(-1).title, "Day End");
  assert.equal(history(evening).events.at(-1).title, "Break start (in progress)");
});

test("leave filters distinguish full leave from approved leave with punches", () => {
  const full = { status: "LEAVE", leaveDayPart: "FULL", leaveRequestId: "l1" };
  const partial = { status: "PRESENT", leaveDayPart: "FIRST_HALF", leaveRequestId: "l2" };
  const rows = [full, partial, { status: "HALF_DAY" }, { status: "ABSENT" }];
  assert.deepEqual(filterRecords(rows, "", "LEAVE"), [full]);
  assert.deepEqual(filterRecords(rows, "", "WITH_LEAVE"), [full, partial]);
  assert.match(csvText(rows, false, zone), /"First half leave","l2"/);
  assert.doesNotMatch(csvText([], true, zone), /Leave request ID/);
  const totals = dailyTotals([
    { totalDays: 2, lateDays: 0, counts: { HALF_DAY: 1, LEAVE: 1 }, leaveDays: 1 },
    { totalDays: 1, lateDays: 0, counts: { LEAVE: 1 } },
  ]);
  assert.equal(totals.LEAVE, 2);
  assert.equal(totals.HALF_DAY, 1);
  assert.equal(totals.ABSENT, 0);
});

test("punch status combines with source and search, and CSV includes the selected status", () => {
  const active = { employee: { employeeCode: "A1" }, source: "MANUAL", isIgnored: false, punchedAt: "2026-12-01T03:00:00Z" };
  const ignored = { ...active, isIgnored: true };
  const rows = [active, ignored, { ...ignored, source: "TERMINAL" }, { ...ignored, employee: { employeeCode: "B2" } }];
  assert.deepEqual(filterRecords(rows, "", "", true), rows);
  assert.deepEqual(filterRecords(rows, "", "", true, "active"), [active]);
  const filtered = filterRecords(rows, "a1", "MANUAL", true, "ignored");
  assert.deepEqual(filtered, [ignored]);
  const csv = csvText(filtered, true, zone);
  assert.match(csv, /"Punch status"/);
  assert.match(csv, /"Ignored"/);
  assert.doesNotMatch(csv, /"Active"/);
  assert.deepEqual(filterRecords([active], "", "", false, "ignored"), [active]);
});

test("short-day filters and CSV preserve calculated status and minutes", () => {
  const short = { status: "SHORT_DAY", workedMinutes: 327, scheduledMinutes: 480, lateMinutes: 15 };
  assert.ok(statuses.includes(short.status));
  const rows = filterRecords([short, { status: "HALF_DAY" }], "", short.status);
  assert.deepEqual(rows, [short]);
  const csv = csvText(rows, false, zone);
  assert.match(csv, /"Short Day".*"327","480","15"/);
  assert.doesNotMatch(csv, /Half Day/);
});

test("short days count once even when late and keep backend attendance credit", () => {
  const totals = dailyTotals([{ totalDays: 1, lateDays: 1, presentDays: 0.6, counts: { SHORT_DAY: 1 }, workedMinutes: 327 }]);
  assert.equal(totals.total, 1);
  assert.equal(totals.SHORT_DAY, 1);
  assert.equal(totals.PRESENT, 0);
  assert.equal(totals.presentDays, 0.6);
  assert.equal(totals.workedMinutes, 327);
});
