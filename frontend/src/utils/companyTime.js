export function validZone(zone) {
  if (typeof zone !== "string" || !zone || /^[+-]/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

const formats = new Map();

function formatter(zone, options) {
  if (!zone) throw new Error("Company timezone is unavailable.");
  const key = JSON.stringify([zone, options]);
  if (!formats.has(key)) {
    if (formats.size >= 32) formats.clear();
    formats.set(key, new Intl.DateTimeFormat("en-GB", { ...options, timeZone: zone }));
  }
  return formats.get(key);
}

export function companyStamp(value, zone, options = { dateStyle: "medium", timeStyle: "short" }) {
  return formatter(zone, options).format(new Date(value));
}

const clock = { year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" };

function wallTime(fmt, instant) {
  const parts = Object.fromEntries(fmt.formatToParts(instant).map(({ type, value }) => [type, value]));
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute + ":" + parts.second;
}

export function officeDate(zone, instant = Date.now()) {
  return wallTime(formatter(zone, clock), instant).slice(0, 10);
}

// Calendar keys are already local. Never apply a timezone offset to a work/leave date.
export function calendarDate(value, zone) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : officeDate(zone, new Date(value));
}

// For Intl date/range labels only. Use the same local calendar for construction
// and display, avoiding the UTC interpretation of bare ISO date strings.
export function calendarLabelDate(value) {
  return new Date(value + "T12:00:00");
}

export function localInstant(date, time, zone) {
  if (!validZone(zone)) throw new Error("Company timezone is unavailable or invalid.");
  const local = date + "T" + time + (time?.length === 5 ? ":00" : "");
  const wall = Date.parse(local + "Z");
  if (!Number.isFinite(wall) || new Date(wall).toISOString().slice(0, 19) !== local) {
    throw new Error("Choose a valid date and time.");
  }

  // Sample offsets on both sides of a transition, then round-trip each candidate.
  // A gap has no matching instant. A fold has two and requires explicit disambiguation.
  const fmt = formatter(zone, clock);
  const matches = new Set();
  for (const sample of [wall - 86400000, wall, wall + 86400000]) {
    const offset = Date.parse(wallTime(fmt, sample) + "Z") - sample;
    const instant = wall - offset;
    if (wallTime(fmt, instant) === local) matches.add(instant);
  }
  if (!matches.size) throw new Error("This local time does not exist in " + zone + ". Choose another time.");
  if (matches.size > 1) throw new Error("This local time is ambiguous in " + zone + ". Choose another time.");
  return new Date([...matches][0]).toISOString();
}
