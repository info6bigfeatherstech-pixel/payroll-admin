export function shiftBody(form, locked = false) {
  const { name, code, description, startTime, endTime, breakMinutes, graceMinutes } = Object.fromEntries(form);
  if (name.trim().length < 2) throw new Error("Enter at least two characters for the name.");
  const details = { name: name.trim(), code: code.trim().toUpperCase(), description: description.trim() || null };
  if (locked) return details;
  const weeklyOffDays = form.getAll("weeklyOffDays").map(Number);
  const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const duration = (minutes(endTime) - minutes(startTime) + 1440) % 1440;
  if (!duration) throw new Error("Start and end times must be different.");
  if (Number(breakMinutes) >= duration) throw new Error("Break must be shorter than the shift.");
  if (weeklyOffDays.length === 7) throw new Error("Select at least one working day.");
  return {
    ...details,
    startTime, endTime, breakMinutes: Number(breakMinutes), graceMinutes: Number(graceMinutes), weeklyOffDays,
  };
}
