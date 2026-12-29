import PageHeader from "../components/PageHeader";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { useReportingManagersQuery } from "../services/workforce";
import { directReports } from "../services/directReports";
import { useTeamLeaveRequestsQuery } from "../services/leaveApi";
import { field } from "../components/DirectoryDialog";
import LeaveTable from "../components/leaves/LeaveTable";
import { ReviewLeave } from "../components/leaves/RequestDialogs";

const pageSize = 10;
const button = "rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-semibold disabled:opacity-40";

export default function TeamLeavePage() {
  const { employee, user } = useWorkspace();
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState("PENDING");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [notice, setNotice] = useState("");
  const directory = useReportingManagersQuery(undefined, {
    skip: !employee?.id, refetchOnMountOrArgChange: true,
  });
  const members = directReports(directory.currentData || [], employee?.id).filter(e => e.user?.id !== user.id);
  const employeeIds = members.map(e => e.id).filter(id => !selected || selected === id);
  const list = useTeamLeaveRequestsQuery({ managerId: employee?.id, employeeIds, status }, {
    skip: !employeeIds.length || directory.isFetching || !!directory.error,
    refetchOnMountOrArgChange: true,
  });
  const rows = list.currentData || [];
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages);
  const visible = rows.slice((current - 1) * pageSize, current * pageSize);

  function filter(setValue, value) {
    setValue(value);
    setPage(1);
    setNotice("");
  }

  return <div className="space-y-4 text-[var(--color-text-primary)]">
    <PageHeader section="Team management" icon={CalendarDays} title="Team Leave"
      description="Review leave requests from employees who report directly to you." />
    <section className="workspace-panel space-y-5">
    <h2 className="directory-title"><CalendarDays />Team requests</h2>
    <div className="grid grid-cols-1 gap-3 rounded-2xl bg-[var(--color-surface-secondary)] p-4 text-sm font-semibold sm:grid-cols-2 [&>label]:min-w-0 [&_.form-control]:bg-white">
      <label>Team member<select className={field} value={selected} onChange={e => filter(setSelected, e.target.value)}>
        <option value="">All direct reports</option>
        {members.map(e => <option value={e.id} key={e.id}>{e.fullName} ({e.employeeCode})</option>)}
      </select></label>
      <label>Status<select className={field} value={status} onChange={e => filter(setStatus, e.target.value)}>
        <option value="">All statuses</option>
        {["Pending", "Approved", "Rejected", "Cancelled"].map(s => <option key={s} value={s.toUpperCase()}>{s}</option>)}
      </select></label>
    </div>
    {notice && <p role="status">{notice}</p>}
    {directory.error ? <p role="alert">{directory.error.message} <button className="underline" onClick={directory.refetch}>Retry</button></p>
      : directory.isFetching || !directory.currentData ? <p role="status">Loading team...</p>
      : !members.length ? <p>No active employees report directly to you.</p>
      : !employeeIds.length ? <button className={button} onClick={() => filter(setSelected, "")}>Show current team</button>
      : list.error ? <p role="alert">{list.error.message} <button className="underline" onClick={list.refetch}>Retry</button></p>
      : list.isFetching || !list.currentData ? <p role="status">Loading requests...</p>
      : <>
        <LeaveTable rows={visible} onOpen={id => { setNotice(""); setDetail(id); }} />
        {pages > 1 && <footer className="flex items-center justify-between gap-2 text-xs">
          <button className={button} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          Page {current} of {pages}
          <button className={button} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </footer>}
      </>}
    {detail && !directory.error && <ReviewLeave id={detail} employees={directory} onClose={() => setDetail(null)}
      onSaved={message => { setNotice(message); setDetail(null); }} />}
    </section>
  </div>;
}
