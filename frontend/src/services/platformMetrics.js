export const fmt = (n) =>
  typeof n === "number"
    ? n.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : n;
export const sum = (rows, key) =>
  +rows.reduce((s, r) => s + r[key], 0).toFixed(2);
export const pct = (n, d) => (d ? +((100 * n) / d).toFixed(1) : 0);
export function selectCompanies({ companies, plans, audit }) {
  return companies.map((c) => {
    const limits = plans.find((p) => p.id === c.planId);
    return {
      ...c,
      limits,
      plan: limits.name,
      seats: limits.seats,
      available: Math.max(0, limits.seats - c.users),
      seatUsage: pct(c.users, limits.seats),
      storage: pct(c.database, limits.database),
      api: pct(c.requests, limits.requests),
      last: audit
        .filter((a) => a.companyId === c.id)
        .map((a) => a.time)
        .sort()
        .at(-1),
      revenue: ["Trial", "Expired"].includes(c.subscription)
        ? 0
        : limits.monthly,
    };
  });
}
export function snapshots(
  history,
  companies,
  { from, to },
  interval = "Daily",
) {
  const selected = new Map(companies.map((c) => [c.id, c]));
  const buckets = new Map();
  for (const row of history) {
    if (!selected.has(row.companyId) || row.date < from || row.date > to)
      continue;
    const week = new Date(row.date);
    week.setUTCDate(week.getUTCDate() - ((week.getUTCDay() + 6) % 7));
    const label =
      interval === "Monthly"
        ? row.date.slice(0, 7)
        : interval === "Weekly"
          ? week.toISOString().slice(0, 10)
          : row.date;
    if (!buckets.has(label)) buckets.set(label, new Map());
    const group = buckets.get(label);
    const prev = group.get(row.companyId);
    group.set(row.companyId, {
      ...(!prev || prev.date < row.date ? row : prev),
      requests: row.requests + (prev?.requests || 0),
      failed: row.failed + (prev?.failed || 0),
    });
  }
  return [...buckets.keys()].sort().map((label) => {
    const rows = [...buckets.get(label).values()];
    return {
      label,
      companies: rows.length,
      registrations: rows.filter((r) => {
        const d = selected.get(r.companyId).registered;
        return d >= from && d >= label && d <= r.date;
      }).length,
      ...Object.fromEntries(
        ["users", "database", "requests", "failed", "revenue"].map((k) => [
          k,
          sum(rows, k),
        ]),
      ),
    };
  });
}
export function distribute(labels, total, weights) {
  const divisor = weights.reduce((a, b) => a + b, 0);
  let acc = 0,
    prev = 0;
  return labels.map((label, i) => {
    acc += weights[i];
    const next = Math.round((total * acc) / divisor);
    const value = next - prev;
    prev = next;
    return { label, value };
  });
}
