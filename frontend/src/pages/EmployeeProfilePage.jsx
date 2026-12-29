import { Link } from "react-router-dom";
import { CalendarDays, KeyRound, UserRound } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";

export default function EmployeeProfilePage() {
  const { user, employee, employeeLoading, employeeError, retryEmployee } = useWorkspace();
  const details = [
    ["Full name", employee?.fullName || user.fullName],
    ["Account email", user.email],
    ["Role", user.role.name],
    ["Account status", user.isActive ? "Active" : "Inactive"],
  ];
  if (employee) details.push(["Employee ID", employee.employeeCode], ["Department", employee.department?.name || "Not assigned"]);
  return <div className="space-y-6">
    <section className="page-hero page-hero-custom relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-4 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center gap-5">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--color-primary)] text-xl font-bold text-[var(--color-accent)]">
          {user.firstName?.[0]}{user.lastName?.[0]}
        </div>
        <div><p className="text-xs font-bold uppercase tracking-widest text-[var(--color-accent-dark)]">{user.role.name} workspace</p>
          <h1 className="mt-1 text-2xl font-bold">{employee?.fullName || user.fullName}</h1>
          <p className="mt-1 break-all text-sm text-[var(--color-text-secondary)]">{user.email}</p>
        </div>
      </div>
    </section>
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm">
      <h2 className="directory-title mb-4"><UserRound size={18} /> Employment details</h2>
      {employeeLoading && <p role="status">Loading employee details...</p>}
      {employeeError && <p role="alert">Employee details unavailable. <button className="underline" onClick={retryEmployee}>Retry</button></p>}
      <dl className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">{details.map(([name, value]) =>
        <div className="rounded-xl border border-[var(--color-border)] bg-white p-2.5 sm:p-4" key={name}>
          <dt className="text-xs text-[var(--color-text-muted)]">{name}</dt>
          <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
        </div>)}</dl>
    </section>
    <div className="flex flex-wrap gap-3 text-sm font-semibold">
      <Link to="/account" className="flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-[var(--color-accent)]"><KeyRound size={16} />Account settings</Link>
      <Link to="/employee/self-history" className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"><CalendarDays size={16} />Self History</Link>
    </div>
  </div>;
}
