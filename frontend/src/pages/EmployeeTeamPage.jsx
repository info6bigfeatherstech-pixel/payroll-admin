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
    <header className="flex items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 sm:p-6">
      <UsersRound className="shrink-0 text-[var(--color-accent-dark)]" />
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-bold sm:text-2xl">My Team</h1>
        <p className="text-xs text-[var(--color-text-secondary)]">Active employees who report directly to you</p>
      </div>
      <span className="rounded-xl bg-[var(--color-primary)] px-3 py-2 font-bold text-[var(--color-accent)]">{members.length}</span>
    </header>
    {!members.length && <p role="status">No active employees currently report to you.</p>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {members.slice(start, start + pageSize).map(person => (
        <article key={person.id} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
          <p className="text-xs font-semibold text-[var(--color-accent-dark)]">{person.employeeCode}</p>
          <h2 className="mt-1 font-bold">{person.fullName}</h2>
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
