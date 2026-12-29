const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

// Mirror teamBE-audit's resolveShiftDate. The API accepts a timestamp only.
export function punchAssignment(time, previous, current) {
  if (previous) {
    const end = minutes(previous.endTime);
    const previousEnd = end > minutes(previous.startTime) ? end - 1440 : end;
    const gap = current ? minutes(current.startTime) - previousEnd : Infinity;
    const cutoff = previousEnd + Math.min(120, Math.max(0, Math.floor(gap / 2)));
    if (minutes(time) <= cutoff) {
      return { shift: previous, previousDay: true, cutoff };
    }
  }
  return current ? { shift: current, previousDay: false } : null;
}
