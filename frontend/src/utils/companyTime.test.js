import test from "node:test";
import assert from "node:assert/strict";
import { calendarLabelDate, calendarDate, companyStamp, localInstant, officeDate, validZone } from "./companyTime.js";
import { manualBody, punchShift, csvText } from "../services/attendanceRecords.js";
import { correctionBody } from "../services/correctionApi.js";

const dubai = "Asia/Dubai";
const kolkata = "Asia/Kolkata";
const ny = "America/New_York";

test("the same office clock maps to different Kolkata and Dubai instants", () => {
  assert.equal(localInstant("2026-01-01", "09:00", kolkata), "2026-01-01T03:30:00.000Z");
  assert.equal(localInstant("2026-01-01", "09:00", dubai), "2026-01-01T05:00:00.000Z");
  assert.equal(companyStamp("2026-01-01T05:00Z", dubai, { timeStyle: "medium" }), "09:00:00");
});

test("office midnight rolls the local date independently of the browser", () => {
  const midnight = localInstant("2026-01-01", "00:00", dubai);
  assert.equal(midnight, "2025-12-31T20:00:00.000Z");
  assert.equal(officeDate(dubai, Date.parse(midnight) - 1), "2025-12-31");
  assert.equal(officeDate(dubai, Date.parse(midnight)), "2026-01-01");
});

test("calendar keys stay unchanged even west of UTC", () => {
  const label = calendarLabelDate("2026-01-01");
  assert.deepEqual([label.getFullYear(), label.getMonth(), label.getDate()], [2026, 0, 1]);
  assert.equal(calendarDate("2026-01-01", ny), "2026-01-01");
  assert.equal(calendarDate("2026-01-01T00:00:00Z", ny), "2025-12-31");
});

test("invalid zones and invalid calendar inputs fail closed", () => {
  for (const zone of [undefined, "", "Invalid/Office", "+05:30"]) {
    assert.equal(validZone(zone), false);
    assert.throws(() => manualBody("E", "2025-01-01", "09:00", zone), /timezone/);
  }
  assert.throws(() => localInstant("2025-02-29", "12:00", ny), /valid date/);
});

test("DST gaps and folds reject guesses, including half-hour transitions", () => {
  assert.throws(() => localInstant("2026-03-08", "02:30", ny), /does not exist/);
  assert.throws(() => localInstant("2026-11-01", "01:30", ny), /ambiguous/);
  assert.throws(() => localInstant("2026-04-05", "01:45", "Australia/Lord_Howe"), /ambiguous/);
});

test("overnight shift keeps its start date across DST and resolves each boundary separately", () => {
  const scope = punchShift({ shiftDate: "2026-03-07", officeDate: "2026-03-08",
    shift: { startTime: "22:00", endTime: "06:00", crossesMidnight: true } }, ny);
  assert.equal(scope.date, "2026-03-07");
  assert.equal(scope.to, "2026-03-08");
  assert.equal(scope.startsAt, Date.parse("2026-03-08T03:00Z"));
  assert.equal(scope.endsAt, Date.parse("2026-03-08T10:00Z"));
});

test("Dubai punches, exports and corrections preserve their respective identifier contracts", () => {
  const date = "2025-01-01", time = "09:00", punchedAt = "2025-01-01T05:00:00.000Z";
  const punch = manualBody("E42", date, time, dubai);
  assert.deepEqual(punch, { employeeCode: "E42", punchedAt, method: "MANUAL", source: "MANUAL" });
  assert.match(csvText([punch], true, dubai), /Asia\/Dubai[\s\S]*09:00:00/);
  const values = { employeeId: "uuid", date, time, timezone: dubai, reason: "Missed punch" };
  assert.deepEqual(correctionBody("add", values), { employeeId: "uuid", punchedAt, reason: values.reason });
  assert.throws(() => correctionBody("add", { ...values, timezone: null }), /timezone/);
});
