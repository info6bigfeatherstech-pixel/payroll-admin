export const dayCharge = days => days + (Number(days) === 1 ? " day" : " days");

export function durationOptions(type, settings) {
  if (!type?.isActive) return {};
  const options = { FULL: "Full day" };
  if (settings?.leaveHalfDayEnabled && type.allowHalfDay && settings.leaveHalfDayCharge > 0) {
    options.FIRST_HALF = "First half (" + dayCharge(settings.leaveHalfDayCharge) + ")";
    options.SECOND_HALF = "Second half (" + dayCharge(settings.leaveHalfDayCharge) + ")";
  }
  if (settings?.leaveShortEnabled && type.allowShortLeave && settings.leaveShortCharge > 0) options.SHORT = "Short leave (" + dayCharge(settings.leaveShortCharge) + ")";
  if (settings?.leaveHourlyEnabled && type.allowHourlyLeave && settings.leaveHourlyMaxHours > 0) options.HOURLY = "Hourly leave";
  return options;
}

export function leavePartLabel({ dayPart, hours }) {
  if (dayPart === "HOURLY") {
    return hours == null ? "Hourly leave" : "Hourly leave (" + hours + (Number(hours) === 1 ? " hour)" : " hours)");
  }
  return { FIRST_HALF: "First half", SECOND_HALF: "Second half", SHORT: "Short leave" }[dayPart];
}

export function applicationError(values, type, settings) {
  const { leaveTypeId, dayPart, hours, from, to, reason } = values;
  if (!leaveTypeId || leaveTypeId !== type?.id || !Object.hasOwn(durationOptions(type, settings), dayPart)) {
    return "Choose an available leave type and duration.";
  }
  if (!from || !to || from > to) return "Choose valid leave dates.";
  if (dayPart !== "FULL" && from !== to) return "Choose a single working day.";
  if (dayPart === "HOURLY" && !(Number(hours) > 0 && Number(hours) <= settings.leaveHourlyMaxHours)) {
    return "Enter more than zero and up to " + settings.leaveHourlyMaxHours + " hours.";
  }
  if (!reason || reason.trim().length < 5 || reason.trim().length > 500) return "Enter a reason of 5 to 500 characters.";
  if (to.slice(0, 4) !== from.slice(0, 4)) return "Submit separate requests for each calendar year.";
  if (Date.parse(to) - Date.parse(from) > 30 * 86400000) return "Select up to 31 calendar days.";
  return "";
}
