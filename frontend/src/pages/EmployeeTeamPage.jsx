import { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { ROLES } from "../auth/permissions";
import { useRecordsQuery } from "../services/workforce";
import Unavailable from "../components/Unavailable";

export default function EmployeeTeamPage() {
  const { employee, employeeLoading, role } = useWorkspace();
  const department = employee?.department;
  const [page, setPage] = useState(1);
  const directory = useRecordsQuery({
    type: "TeamEmployee", departmentId: department?.id, isActive: true, pageSize: 20, page,
  }, { skip: role !== ROLES.MANAGER || !department?.id, refetchOnMountOrArgChange: true });
  if (employeeLoading) return <p role="status">Loading team...</p>;
  if (!department) return <Unavailable title="Team">No department information is available for your account.</Unavailable>;
  const title = department.name + " Team";
  if (role !== ROLES.MANAGER) return <Unavailable title={title}>The employee directory is unavailable for your account.</Unavailable>;
  if (directory.error) return <p role="alert">{directory.error.message} <button className="underline" onClick={directory.refetch}>Retry</button></p>;
  const result = directory.currentData;
  if (!result) return <p role="status">Loading team...</p>;
  return <section className="space-y-5">
    <h1 className="text-2xl font-bold">{title}</h1>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {result.data.map(person => <article key={person.id} className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
        <h2 className="font-bold">{person.fullName}{person.id === employee.id && " (You)"}</h2>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{person.designation?.name}</p>
        <p className="mt-3 break-all text-xs">{person.email}</p>
      </article>)}
    </div>
    {!result.data.length && <p>No active employees in this department.</p>}
    {result.meta.totalPages > 1 && <div className="flex gap-4 text-sm">
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      {page} / {result.meta.totalPages}
      <button disabled={page >= result.meta.totalPages} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </section>;
}
