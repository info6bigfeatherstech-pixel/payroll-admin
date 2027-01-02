export function backTarget(pathname, home, entryIndex, currentIndex) {
  if ((pathname.replace(/\/+$/, "") || "/") === home) return null;
  return Number.isInteger(entryIndex) && currentIndex > entryIndex ? -1 : home;
}
