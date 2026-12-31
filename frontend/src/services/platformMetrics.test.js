import test from "node:test";
import assert from "node:assert/strict";
import { demo } from "../data/platformAdmin/demo.js";
import {
  selectCompanies,
  snapshots,
  sum,
  distribute,
} from "./platformMetrics.js";
const rows = selectCompanies(demo);
test("platform and detail snapshots reconcile to the company directory", () => {
  assert.equal(new Set(rows.map((c) => c.id)).size, 10);
  for (const group of [rows, ...rows.map((c) => [c])]) {
    for (const interval of ["Daily", "Weekly", "Monthly"]) {
      const series = snapshots(demo.history, group, demo.period, interval);
      for (const key of ["users", "database", "revenue"])
        assert.equal(series.at(-1)[key], sum(group, key));
      assert.equal(sum(series, "requests"), sum(group, "requests"));
      assert.equal(
        sum(
          distribute(demo.modules, sum(series, "requests"), demo.moduleWeights),
          "value",
        ),
        sum(group, "requests"),
      );
    }
  }
});
test("date filters exclude pre-registration periods and keep daily flow totals", () => {
  const subset = snapshots(demo.history, rows, {
    from: "2026-12-02",
    to: "2026-12-04",
  });
  assert.equal(subset.length, 3);
  assert.equal(
    snapshots(demo.history, [rows.at(-1)], {
      from: demo.start,
      to: "2026-11-30",
    }).length,
    0,
  );
  assert.equal(
    sum(subset, "requests"),
    sum(
      demo.history.filter(
        (r) => r.date >= "2026-12-02" && r.date <= "2026-12-04",
      ),
      "requests",
    ),
  );
});
test("plan changes recompute linked seats without modifying source", () => {
  const next = selectCompanies({
    ...demo,
    plans: demo.plans.map((p) =>
      p.id === rows[0].planId ? { ...p, seats: 1000 } : p,
    ),
  });
  assert.equal(next[0].available, 0);
  assert.equal(next[0].seatUsage, 132);
  assert.equal(rows[0].seats, 1500);
});
