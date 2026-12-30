// Hourly leave can consume hundredths of a day. Keep the input step anchored at zero.
export function allocationMinimum(balance) {
  const committed = (balance?.used ?? 0) + (balance?.pending ?? 0);
  return Math.ceil(Math.round(committed * 100) / 25) / 4;
}

export function allocationError(days, type, balance) {
  if (!type?.isActive || !type.isPaid) return "Only active paid leave types can receive an allocation.";
  const value = Number(days);
  if (days == null || String(days).trim() === "" || !Number.isInteger(value * 4) || value < 0 || value > 366) {
    return "Enter 0 to 366 days in steps of 0.25.";
  }
  const minimum = allocationMinimum(balance);
  if (value < minimum) return "Used and pending leave require at least " + minimum + " days.";
  return "";
}

export const balanceDays = value => Number(value.toFixed(2));
