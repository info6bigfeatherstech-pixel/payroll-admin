import { allocationError, allocationMinimum } from "../services/leaveAllocation.js";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { applicationError, durationOptions } from "../services/leaveDuration.js";

const type = { id: "cl", name: "Casual", isActive: true, allowShortLeave: true, allowHourlyLeave: true };
const settings = { leaveShortEnabled: true, leaveHourlyEnabled: true, leaveHourlyMaxHours: 2.75, leaveShortCharge: 0.5 };
const request = { leaveTypeId: "cl", from: "2026-12-28", to: "2026-12-28", reason: "Travel" };

test("company and type flags control visibility and reject stale submissions", () => {
  assert.deepEqual(Object.keys(durationOptions(type, null)), ["FULL"]);
  for (const [dayPart, flag, rule] of [["SHORT", "leaveShortEnabled", "allowShortLeave"], ["HOURLY", "leaveHourlyEnabled", "allowHourlyLeave"]]) {
    const values = { ...request, dayPart, ...(dayPart === "HOURLY" && { hours: "2.75" }) };
    assert.equal(applicationError(values, type, settings), "");
    for (const [option, policy] of [[type, { ...settings, [flag]: false }], [{ ...type, [rule]: false }, settings],
      [{ ...type, isActive: false }, settings], [type, null]]) {
      assert.equal(durationOptions(option, policy)[dayPart], undefined);
      assert.ok(applicationError(values, option, policy));
    }
    for (const change of [{ to: "2026-12-29" }, { from: "" }, { reason: "   a  " }, { leaveTypeId: "" }]) {
      assert.ok(applicationError({ ...values, ...change }, type, settings));
    }
  }
});

test("hourly leave requires positive hours within the configured maximum", () => {
  for (const hours of [undefined, "", "invalid", 0, -1, 2.76]) {
    assert.match(applicationError({ ...request, dayPart: "HOURLY", hours }, type, settings), /hours/);
  }
});

test("yearly paid allocations accept quarters independently of request eligibility", () => {
  const paid = { isActive: true, isPaid: true, allowShortLeave: false, allowHalfDay: false };
  for (const days of ["0", "0.25", "0.50", "0.75", "10.25", "366"]) {
    assert.equal(allocationError(days, paid), "");
  }
  for (const days of ["", -0.25, 0.1, 1.26, 366.25, "invalid"]) assert.ok(allocationError(days, paid));
  for (const flag of ["isPaid", "isActive"]) assert.ok(allocationError(0.25, { ...paid, [flag]: false }));
  const balance = { used: 0.16, pending: 0.25 };
  assert.equal(allocationMinimum(balance), 0.5);
  assert.ok(allocationError(0.25, paid, balance));
  assert.equal(allocationError(0.5, paid, balance), "");
});

test("request options show configured charges only for eligible day parts", () => {
  const policy = { ...settings, leaveHalfDayEnabled: true, leaveHalfDayCharge: 0.75, leaveShortCharge: 0.25 };
  const eligible = { ...type, allowHalfDay: true };
  const choices = durationOptions(eligible, policy);
  assert.match(choices.FIRST_HALF, /0.75 days/);
  assert.match(choices.SECOND_HALF, /0.75 days/);
  assert.match(choices.SHORT, /0.25 days/);
  assert.equal(durationOptions(type, policy).FIRST_HALF, undefined);
  assert.equal(durationOptions(eligible, { ...policy, leaveHalfDayEnabled: false }).SECOND_HALF, undefined);
  assert.ok(applicationError({ ...request, dayPart: "QUARTER" }, eligible, policy));
});

test("employee history, management rows and review show hours and backend day charges", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "leave-view-test", enforce: "pre",
      resolveId(id) {
        if (id.endsWith("/context/WorkspaceContext")) return "virtual:workspace";
      },
      load(id) {
        if (id === "virtual:workspace") return 'export const useWorkspace = () => ({ timezone: "Asia/Kolkata" });';
      },
      transform(source, id) {
        if (id.endsWith("/EmployeeLeavePage.jsx")) return source + "\nexport { HistoryEntry };";
      },
    }],
  });
  t.after(() => server.close());
  const { HistoryEntry } = await server.ssrLoadModule("/src/pages/EmployeeLeavePage.jsx");
  const { default: Table } = await server.ssrLoadModule("/src/components/leaves/LeaveTable.jsx");
  const { default: Summary } = await server.ssrLoadModule("/src/components/leaves/RequestSummary.jsx");
  const { default: Card } = await server.ssrLoadModule("/src/components/leaves/BalanceCard.jsx");
  const balance = { allocated: 2.75, used: 0.16, pending: 0.5, available: 2.0900000000000003 };
  const card = renderToStaticMarkup(createElement(Card, { type, balance }));
  assert.match(card, />2.09<.*days available/);
  assert.match(card, /Allocated.*>2.75<.*Used.*>0.16<.*Pending.*>0.5</);
  for (const [dayPart, days, description] of [
    ["HOURLY", 0.16, "Hourly leave (1.25 hours)"], ["SHORT", 0.25, "Short leave"],
    ["FIRST_HALF", 0.75, "First half"], ["SECOND_HALF", 0.5, "Second half"],
  ]) {
    const row = { ...request, id: "l", employee: { fullName: "Test Employee" }, leaveType: type, status: "PENDING",
      createdAt: "2026-12-01T10:00:00Z", dayPart, hours: dayPart === "HOURLY" ? 1.25 : null, days };
    for (const component of [HistoryEntry, Table, Summary]) {
      const html = renderToStaticMarkup(createElement(component, { row, rows: [row] }));
      assert.ok(html.includes(description));
      assert.ok(html.includes(String(row.days)));
    }
  }
});
