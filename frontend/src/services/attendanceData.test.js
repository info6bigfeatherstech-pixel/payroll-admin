import test from "node:test";
import assert from "node:assert/strict";
import { formatDay, weekDates, weekStart, weeklyCounts } from "./attendanceData.js";

test("weeks start Monday and cross calendar years", () => {
  assert.equal(weekStart("2027-01-03", false), "2026-12-28");
  assert.equal(weekStart("2027-01-04", true), "2026-12-28");
  assert.equal(weekDates("2026-12-28")[6], "2027-01-03");
});

test("weekly totals use backend present-day equivalents and explicit absences", () => {
  const result = weeklyCounts([[
    { totalDays: 3, lateDays: 0, presentDays: 1.5, counts: { PRESENT: 1, HALF_DAY: 1, ABSENT: 1 } },
    { totalDays: 1, lateDays: 1, presentDays: 0.6, counts: { SHORT_DAY: 1 } },
  ], []]);
  assert.deepEqual(result[0], { day: "Mon", present: 2.1, shortDay: 1, absent: 1, leave: 0, inProgress: 0, missingPunch: 0, holiday: 0, weeklyOff: 0 });
  assert.deepEqual(result[1], { day: "Tue", present: 0, shortDay: 0, absent: 0, leave: 0, inProgress: 0, missingPunch: 0, holiday: 0, weeklyOff: 0 });
});

test("office times and late arrivals map to existing history fields", () => {
  const record = { id: "a", date: "2026-12-28", lastPunchTime: "17:15", isFinalized: true, checkInTime: "09:12", checkOutTime: "17:15", workedMinutes: 483, lateMinutes: 12 };
  assert.deepEqual(formatDay({ ...record, status: "PRESENT" }), {
    id: "a", date: record.date, status: "Late", lastPunchTime: "17:15", isFinalized: true, checkIn: "09:12", checkOut: "17:15", workingHours: "8h 3m",
  });
  assert.equal(formatDay({ ...record, status: "MISSING_PUNCH" }).status, "Missing Punch");
});

test("personal history shows approved leave separately from attendance status", () => {
  const full = { date: "2026-12-28", status: "LEAVE", leaveDayPart: "FULL" };
  assert.equal(formatDay(full).leave, "Full day leave");
  const partial = formatDay({ status: "HALF_DAY", leaveDayPart: "SECOND_HALF" });
  assert.equal(partial.status, "Half Day");
  assert.equal(partial.leave, "Second half leave");
  assert.equal(formatDay({ status: "HALF_DAY" }).leave, undefined);
  assert.deepEqual(weeklyCounts([[{ totalDays: 1, lateDays: 0, counts: { LEAVE: 1 } }]])[0], { day: "Mon", present: 0, shortDay: 0, absent: 0, leave: 1, inProgress: 0, missingPunch: 0, holiday: 0, weeklyOff: 0 });
});

test("late short days retain the calculated status and worked time in employee history", () => {
  const day = formatDay({ status: "SHORT_DAY", lateMinutes: 15, workedMinutes: 327 });
  assert.equal(day.status, "Short Day");
  assert.equal(day.workingHours, "5h 27m");
});

test("weekly chart includes shifts without credited days", () => {
  const [day] = weeklyCounts([[{
    totalDays: 6, lateDays: 0, presentDays: 0,
    counts: { IN_PROGRESS: 3, MISSING_PUNCH: 2, WEEKLY_OFF: 1 },
  }]]);
  assert.deepEqual(day, {
    day: "Mon", present: 0, shortDay: 0, absent: 0, leave: 0,
    inProgress: 3, missingPunch: 2, holiday: 0, weeklyOff: 1,
  });
});

test("weekly chart keeps holiday records separate from absences and weekly offs", () => {
  const [day] = weeklyCounts([[{ totalDays: 7, lateDays: 0, presentDays: 0, counts: { HOLIDAY: 6, WEEKLY_OFF: 1 } }]]);
  assert.equal(day.holiday, 6);
  assert.equal(day.weeklyOff, 1);
  assert.equal(day.absent, 0);
  assert.equal(day.present, 0);
});
