import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { ROLES } from "../auth/permissions.js";

test("closed months disable attendance writes while records and history remain readable", async t => {
  const server = await createServer({
    root: fileURLToPath(new URL("../../", import.meta.url)), configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: "month-forms", enforce: "pre",
      resolveId(id) {
        if (id === "virtual:month" || /\/(WorkspaceContext|attendanceApi|workforce|departmentApi|correctionApi|leaveApi|shifts)$/.test(id)) return "virtual:month";
      },
      load(id) {
        if (id === "virtual:month") return `
          export const state = { timezone: "Asia/Kolkata", reads: [] };
          export const useWorkspace = () => state;
          export function useAttendanceMonthsQuery(year, { skip }) {
            if (!skip) state.reads.push(year);
            return skip ? {} : state.query;
          }
          export const useSelfHistoryQuery = (_, options) => {
            if (!options.skip) throw new Error("Unexpected self history request");
            return {};
          };
          export const useEmployeeHistoryQuery = args => {
            state.historyArgs = args;
            return { currentData: { records: [], summary: state.monthSummary } };
          };
          export const useAttendanceDetailQuery = () => ({ currentData: state.row });
          export const useReportingManagersQuery = () => ({ data: [] });
          export const useGetDepartmentOptionsQuery = () => ({});
          export const useCurrentShiftQuery = () => ({});
          export const useShiftPunchesQuery = () => ({});
          export const useManualPunchMutation = () => [null, {}];
          export const useCalculateAttendanceMutation = useManualPunchMutation;
          export const useSaveCorrectionMutation = useManualPunchMutation;
          export const useLeaveRequestQuery = () => ({ currentData: state.leave });
          export const useCreateLeaveRequestMutation = useManualPunchMutation;
          export const useApproveLeaveMutation = useManualPunchMutation;
          export const useRejectLeaveMutation = useManualPunchMutation;
          export const useCancelLeaveMutation = useManualPunchMutation;
          export const useCorrectionsQuery = useCurrentShiftQuery;
          export const useCorrectionDetailQuery = useCurrentShiftQuery;
        `;
      },
      transform(source, id) {
        if (id.endsWith("/DirectoryDialog.jsx")) return source.replace(/export default function DirectoryDialog[\s\S]*?export function FormSection/,
          "export default function Dialog({children, headerAction}) { return <>{headerAction}{children}</>; } export function FormSection");
        // SSR does not run PunchFields effects. Supply the resolved overnight shift date.
        if (id.endsWith("/AttendanceDialogs.jsx") || id.endsWith("/Corrections.jsx")) {
          return source.replace('const [shiftDate, setShiftDate] = useState("");', 'const [shiftDate, setShiftDate] = useState("2026-12-31");');
        }
      },
    }],
  });
  t.after(() => server.close());
  const { state } = await server.ssrLoadModule("virtual:month");
  const { AttendanceForm, RecordDetails } = await server.ssrLoadModule("/src/components/attendance/AttendanceDialogs.jsx");
  const { CorrectionForm } = await server.ssrLoadModule("/src/components/attendance/Corrections.jsx");
  const { default: Table } = await server.ssrLoadModule("/src/components/attendance/AttendanceTable.jsx");
  const { useMonthGuard } = await server.ssrLoadModule("/src/components/attendance/useMonthGuard.js");
  const { ReviewLeave } = await server.ssrLoadModule("/src/components/leaves/RequestDialogs.jsx");
  const date = "2026-12-31";
  const row = { id: "p", employee: { id: "e", fullName: "Test Employee" }, date, shiftDate: date,
    officeDate: "2027-01-01", punchedAt: "2026-12-31T19:00:00Z", status: "SHORT_DAY" };
  state.row = row;
  state.role = ROLES.HR;
  state.user = { id: "u" };
  state.leave = { employee: row.employee, employeeId: "e", status: "PENDING", from: date, to: date,
    dayPart: "SHORT", days: 0.25, leaveType: { name: "Casual" }, createdAt: "2026-12-01T08:00:00Z" };
  const render = (Component, props) => renderToStaticMarkup(createElement(Component, props));
  const { default: MonthlyHistory } = await server.ssrLoadModule("/src/components/attendance/MonthlyHistory.jsx");
  const monthly = render(MonthlyHistory, { subject: row.employee, initialMonth: "2024-02" });
  assert.deepEqual(state.historyArgs, { employeeId: "e", month: "2024-02" });
  assert.match(monthly, /Test Employee/);
  assert.match(monthly, /Attendance calendar/);
  assert.match(monthly, /Attendance history/);
  assert.match(monthly, /February 2024/);
  assert.match(monthly, /0 records/);
  state.monthSummary = {
    totalDays: 20, presentDays: 17, lateDays: 2, leaveDays: 1,
    pendingDays: 1, finalizedDays: 19, workedMinutes: 6450, lateMinutes: 24,
    counts: { ABSENT: 1, HALF_DAY: 1, SHORT_DAY: 0 },
  };
  const card = render(MonthlyHistory, { subject: row.employee, initialMonth: "2024-02" });
  assert.match(card, /20 records/);
  assert.match(card, /Time summary/);
  assert.match(card, /1 pending/);
  assert.match(card, /19 finalized days/);
  assert.match(card, /aria-pressed="true"[^>]*>.*Calendar/);
  const embedded = render(MonthlyHistory, { subject: row.employee, embedded: true, initialMonth: "2024-02" });
  assert.match(embedded, /employee-month-controls.*February 2024.*Attendance calendar.*Attendance history/s);
  assert.doesNotMatch(embedded, /log-avatar/);
  const employeeCard = render(MonthlyHistory, { subject: row.employee });
  assert.match(employeeCard, /month-card/);
  assert.match(employeeCard, /Attendance calendar/);
  assert.match(employeeCard, /Attendance history/);
  const { default: Profile } = await server.ssrLoadModule("/src/components/employees/EmployeeProfileCard.jsx");
  const profile = render(Profile, { employee: { ...row.employee, email: "sample@example.test", isActive: true } });
  assert.match(profile, /Test Employee/);
  assert.match(profile, /mailto:sample@example.test/);
  assert.match(profile, /Shift unassigned/);
  assert.match(profile, /Uploaded documents/);
  const action = { id: row.id, onMonth: () => {} };
  assert.match(render(RecordDetails, { ...action, collection: "attendance" }), /View full month/);
  assert.match(render(RecordDetails, { ...action, collection: "attendance" }), /Attendance date.*type="date".*value="2026-12-31"/s);
  for (const collection of ["punches", "attendance/me"]) {
    assert.doesNotMatch(render(RecordDetails, { ...action, collection }), /Attendance date/);
    assert.doesNotMatch(render(RecordDetails, { ...action, collection }), /View full month/);
  }
  assert.doesNotMatch(render(RecordDetails, { id: row.id, collection: "attendance" }), /View full month/);
  for (const status of ["CLOSED", "OPEN", "READY"]) {
    state.query = { currentData: [{ month: "2026-12", status }] };
    const locked = status === "CLOSED";
    for (const [Component, props] of [
      [AttendanceForm, { manual: true, date: row.officeDate }], [AttendanceForm, { manual: false, date }],
      ...["add", "ignore", "restore"].map(action => [CorrectionForm, { action, row, date }]),
    ]) {
      const html = render(Component, props);
      assert.equal(/type="submit"[^>]*disabled=""/.test(html), locked);
      assert.equal(html.includes("2026-12 is closed"), locked);
    }
    const review = render(ReviewLeave, { id: "l", employees: { data: [] } });
    assert.match(review, /Short leave/);
    for (const action of ["Approve", "Reject", "Cancel leave"]) {
      assert.ok(review.includes('data-action="' + action + '"'));
      assert.equal(review.includes('data-action="' + action + '" disabled=""'), locked);
    }
    const details = render(RecordDetails, { collection: "punches", id: "p", onCorrect: () => {} });
    assert.equal(/<button disabled=""[^>]*>Ignore Punch/.test(details), locked);
    const html = render(Table, { records: [row], query: "", filter: "", correctionDisabled: locked,
      onCorrect: () => {}, onHistory: () => {}, onView: () => {} });
    assert.match(html, /Short Day/);
    assert.match(html, /View details for Test Employee/);
    assert.match(html, /Correction History/);
    assert.equal(/<button disabled=""[^>]*>Add Correction/.test(html), locked);
  }
  assert.ok(state.reads.every(year => year === "2026"));
  state.query = { error: { status: 503 } };
  assert.match(render(AttendanceForm, { date }), /Cannot verify attendance month.*Refresh status/);
  state.reads = [];
  function LeaveGuard() {
    const guard = useMonthGuard(date, date, { leave: true });
    return guard.serverOnly && !guard.blocked ? "Server check" : "Blocked";
  }
  for (const role of [ROLES.MANAGER, ROLES.TEAM_LEAD, ROLES.EMPLOYEE]) {
    state.role = role;
    assert.equal(render(LeaveGuard), "Server check");
    assert.match(render(ReviewLeave, { personal: true, id: "l" }), /data-action="Cancel leave" aria-pressed/);
    render(RecordDetails, { collection: "attendance/me", id: "p" });
  }
  assert.deepEqual(state.reads, []);
});
