import PageHeader from "../components/PageHeader";
import { useState } from "react";
import { UsersRound } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { ROLES } from "../auth/permissions";
import { useReportingManagersQuery } from "../services/workforce";
import { directReports } from "../services/directReports";
import Unavailable from "../components/Unavailable";

const pageSize = 20;

export default function EmployeeTeamPage() {
  const { employee, employeeLoading, employeeError, retryEmployee, role } = useWorkspace();
  const [page, setPage] = useState(1);
  const directory = useReportingManagersQuery(undefined, {
    skip: role !== ROLES.MANAGER || !employee?.id,
    refetchOnMountOrArgChange: true,
  });

  if (role !== ROLES.MANAGER) return <Unavailable title="Team">The employee directory is unavailable for your account.</Unavailable>;
  if (employeeLoading) return <p role="status">Loading your profile...</p>;
  if (employeeError && employeeError.status !== 404) {
    return <p role="alert">Could not load your profile. <button className="underline" onClick={retryEmployee}>Retry</button></p>;
  }
  if (!employee?.id) return <Unavailable title="My Team">Ask HR to link your login to an active employee record.</Unavailable>;
  if (directory.error) return <p role="alert">{directory.error.message} <button className="underline" onClick={directory.refetch}>Retry</button></p>;
  if (!directory.currentData) return <p role="status">Loading team...</p>;

  const members = directReports(directory.currentData, employee.id);
  const pages = Math.ceil(members.length / pageSize);
  const currentPage = Math.min(page, pages || 1);
  const start = (currentPage - 1) * pageSize;

  return <section className="space-y-4">
    <PageHeader section="My workspace" icon={UsersRound} title="My Team"
      description="Active employees who report directly to you.">
      <span className="rounded-xl bg-[var(--color-primary)] px-3 py-2 font-bold text-[var(--color-accent)]">{members.length}</span>
    </PageHeader>
    {!members.length && <p role="status">No active employees currently report to you.</p>}
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      {members.slice(start, start + pageSize).map(person => (
        <article key={person.id} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-sm [overflow-wrap:anywhere]">
          <header className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--color-accent-light)] text-sm font-bold text-[var(--color-accent-dark)]">
              {(person.fullName || person.employeeCode || "").trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase()}
            </span>
            <div><h2 className="font-bold">{person.fullName}</h2>
              <p className="text-xs text-[var(--color-text-secondary)]">ID {person.employeeCode}</p>
            </div>
          </header>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{person.designation?.name}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">{person.department?.name}</p>
          <p className="mt-3 border-t border-[var(--color-border)] pt-3 text-xs">{person.email}</p>
        </article>
      ))}
    </div>
    {pages > 1 && <nav aria-label="Team pages" className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <button className="py-2 disabled:opacity-40" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
      {currentPage} / {pages}
      <button className="py-2 disabled:opacity-40" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>Next</button>
    </nav>}
  </section>;
}
