import { useState } from "react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext";
import { ROLES } from "../../auth/permissions";
import { useReportingManagersQuery } from "../../services/workforce";
import { directReports } from "../../services/directReports";
import { useLeaveRequestsQuery, useTeamLeaveRequestsQuery } from "../../services/leaveApi";
import LeaveTable from "../leaves/LeaveTable";
import { ReviewLeave } from "../leaves/RequestDialogs";

export default function PendingLeaveApprovals() {
  const { role, employee, user } = useWorkspace();
  const manager = role === ROLES.MANAGER;
  const [id, setId] = useState(null);
  const [notice, setNotice] = useState("");
  const directory = useReportingManagersQuery(undefined, {
    skip: manager ? !employee?.id : !id, refetchOnMountOrArgChange: true,
  });
  const employeeIds = directReports(directory.currentData || [], employee?.id)
    .filter(person => person.user?.id !== user.id).map(person => person.id);
  const requests = useLeaveRequestsQuery({ pageSize: 5, filters: { status: "PENDING" } }, {
    skip: manager, pollingInterval: 60000, refetchOnMountOrArgChange: true,
  });
  const team = useTeamLeaveRequestsQuery({ managerId: employee?.id, employeeIds, status: "PENDING" }, {
    skip: !manager || directory.isFetching || !!directory.error || !employeeIds.length,
    refetchOnMountOrArgChange: true,
  });
  const emptyTeam = manager && directory.currentData && !directory.isFetching && !employeeIds.length;
  const rows = manager ? (emptyTeam ? [] : team.currentData) : requests.currentData?.data;
  const total = manager ? rows?.length : requests.currentData?.meta.total;
  const query = manager ? (directory.error ? directory : team) : requests;

  return <section className="space-y-4 rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text-primary)]">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">{manager ? "Pending team leave" : "Pending leave requests"} {total != null && "(" + total + ")"}</h2>
      <Link to="/leaves" className="text-sm font-semibold underline underline-offset-4">View all requests</Link>
    </header>
    {notice && <p role="status">{notice}</p>}
    {query.error ? <p role="alert">{query.error.message} <button className="underline" onClick={query.refetch}>Retry</button></p>
      : !rows ? <p role="status">Loading requests...</p>
      : !rows.length ? <p className="text-sm">No pending leave requests.</p>
      : <LeaveTable rows={rows.slice(0, 5)} onOpen={value => { setNotice(""); setId(value); }} />}
    {id && <ReviewLeave id={id} employees={directory} onClose={() => setId(null)}
      onSaved={message => { setId(null); setNotice(message); }} />}
  </section>;
}
