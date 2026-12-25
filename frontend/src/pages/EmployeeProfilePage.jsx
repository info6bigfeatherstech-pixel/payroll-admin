import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, BriefcaseBusiness, CalendarCheck, CalendarDays, Check, ClipboardList, HeartPulse, IdCard, MapPin, UserRound, UsersRound, Wallet } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import EmployeeProfileCard from "../components/employee/EmployeeProfileCard";
import EmployeeDocumentsCard from "../components/employee/EmployeeDocumentsCard";
import { useGetEmployeeByCodeQuery, useGetEmployeeProfileQuery } from "../services/employeeApi";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import { getApiErrorMessage } from "../utils/apiError";

const formatDate = (value) => value ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not provided";

export default function EmployeeProfilePage() {
  const { employees, activeEmployeeId, role } = useWorkspace();
  const {
    data: employeeResponse,
    error: employeeError,
    isError: employeeFailed,
    isLoading: employeeLoading,
    refetch: refetchEmployee,
  } = useGetEmployeeByCodeQuery(activeEmployeeId, { skip: !activeEmployeeId });
  const employeeRecord = employeeResponse?.data;
  const {
    data: profileResponse,
    error: profileError,
    isError: profileFailed,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useGetEmployeeProfileQuery(employeeRecord?.id, { skip: !employeeRecord?.id });
  const profile = profileResponse?.data;
  const legacyEmployee = employees.find((item) => item.employeeId === activeEmployeeId);
  const employee = employeeRecord && profile ? {
    ...legacyEmployee,
    ...employeeRecord,
    ...profile,
    employeeId: employeeRecord.employeeCode,
    name: `${employeeRecord.firstName} ${employeeRecord.lastName}`.trim(),
    department: employeeRecord.departmentInfo?.name || employeeRecord.department || "",
  } : null;

  if (employeeLoading || profileLoading) {
    return <section role="status" className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">Loading employee profile…</section>;
  }

  if (employeeFailed || profileFailed) {
    const retry = employeeFailed ? refetchEmployee : refetchProfile;
    const error = employeeFailed ? employeeError : profileError;
    return <section className="rounded-2xl border border-[var(--color-danger)]/20 bg-[var(--color-surface)] p-8 text-center">
      <AlertCircle size={24} className="mx-auto text-[var(--color-danger)]" />
      <p role="alert" className="mt-3 text-sm text-[var(--color-danger)]">
        {getApiErrorMessage(error, "Unable to load the employee profile.")}
      </p>
      <button type="button" onClick={retry} className="mt-4 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white">Retry</button>
    </section>;
  }

  if (!employee) {
    return <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-muted)]">No employee profile is connected to this account.</section>;
  }

  const initials = employee.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const profileFields = [employee.email, employee.phone, employee.address, employee.dateOfBirth, employee.bloodGroup, employee.emergencyContactName, employee.emergencyContactRelation, employee.emergencyContactPhone];
  const completion = Math.round(profileFields.filter(Boolean).length / profileFields.length * 100);
  const canViewCompensation = hasPermission(role, PERMISSIONS.EMPLOYEE_COMPENSATION_VIEW);
  const employmentDetails = [
    { label: "Employee ID", value: employee.employeeId, icon: IdCard },
    { label: "Department", value: employee.department || "Not assigned", icon: UsersRound },
    { label: "Designation", value: employee.designation || "Not assigned", icon: BriefcaseBusiness },
    { label: "Joining date", value: formatDate(employee.joiningDate), icon: CalendarDays },
    ...(canViewCompensation ? [{ label: "Salary", value: employee.salary == null ? "Not provided" : `₹${Number(employee.salary).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: Wallet }] : []),
    { label: "Manager", value: employee.managerName || employee.manager || "Not assigned", icon: UserRound },
    { label: "Work location", value: employee.workLocation || employee.location || "Not added", icon: MapPin },
    { label: "Employment type", value: employee.employmentType || "Not added", icon: ClipboardList },
  ];
  const quickLinks = [
    { title: "My Tasks", description: "View assigned work", path: "/employee/tasks", icon: ClipboardList, tone: "var(--color-accent-dark)", surface: "var(--color-accent-light)" },
    { title: "Leave Requests", description: "Check your requests", path: "/employee/leave-request", icon: CalendarCheck, tone: "var(--color-info)", surface: "var(--color-info-bg)" },
    { title: "Self History", description: "Attendance and leave", path: "/employee/self-history", icon: CalendarDays, tone: "var(--color-success)", surface: "var(--color-success-bg)" },
  ];

  return <div className="space-y-5">
    <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-5 shadow-sm sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-[var(--color-accent)]/10" />
      <div className="relative flex flex-wrap items-center gap-5"><div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-[var(--color-primary)] text-xl font-bold text-[var(--color-accent)] shadow-sm">{initials}</div><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent-dark)]">Employee workspace</p><h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">{employee.name}</h1><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{employee.designation || "Employee"}{employee.department ? ` | ${employee.department}` : ""}</p></div><span className="rounded-full bg-[var(--color-success-bg)] px-3 py-1.5 text-[10px] font-bold text-[var(--color-success)]">{employee.status || "Active"}</span></div>
    </section>

    <div className="grid gap-4 xl:grid-cols-5"><section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:col-span-3"><div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-sm font-bold text-[var(--color-text-primary)]">Profile completion</p><p className="mt-1 text-xs text-[var(--color-text-muted)]">Complete your details to keep your profile up to date.</p></div><span className="rounded-full bg-[var(--color-accent-light)] px-3 py-1.5 text-xs font-bold text-[var(--color-accent-dark)]">{completion}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]"><div className="h-full rounded-full bg-[var(--color-accent-dark)] transition-all" style={{ width: `${completion}%` }} /></div><div className="mt-3 flex items-center gap-1.5 text-[10px] text-[var(--color-text-muted)]"><Check size={12} className="text-[var(--color-success)]" />{profileFields.filter(Boolean).length} of {profileFields.length} personal details added</div></section>
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:col-span-2"><div className="mb-3 flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-danger-bg)] text-[var(--color-danger)]"><HeartPulse size={16} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Emergency contact</h2><p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">For urgent situations</p></div></div><p className="text-sm font-bold text-[var(--color-text-primary)]">{employee.emergencyContactName || "Not added yet"}</p><p className="mt-1 text-xs text-[var(--color-text-secondary)]">{[employee.emergencyContactRelation, employee.emergencyContactPhone].filter(Boolean).join(" | ") || "Add a contact from Edit profile."}</p></section></div>

    <div className="grid items-start gap-4 xl:grid-cols-5"><div className="xl:col-span-3"><EmployeeProfileCard key={employee.employeeId} employee={employee} profile={profile} /></div><section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5 xl:col-span-2"><div className="mb-4 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><UserRound size={18} /></span><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Employment details</h2><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Your role and organization information</p></div></div><div className="grid gap-2 sm:grid-cols-2">{employmentDetails.map((detail) => { const Icon = detail.icon; return <div key={detail.label} className="min-w-0 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-3"><p className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]"><Icon size={12} />{detail.label}</p><p className="mt-1.5 truncate text-xs font-bold text-[var(--color-text-primary)]" title={detail.value}>{detail.value}</p></div>; })}</div></section></div>

    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5"><div className="mb-3 flex items-center justify-between"><div><h2 className="text-sm font-bold text-[var(--color-text-primary)]">Quick access</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Your most used employee pages</p></div><ArrowRight size={16} className="text-[var(--color-text-muted)]" /></div><div className="grid gap-2 sm:grid-cols-3">{quickLinks.map((item) => { const Icon = item.icon; return <Link key={item.path} to={item.path} className="group flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3 transition hover:-translate-y-0.5 hover:border-[var(--color-accent-dark)]/30 hover:shadow-sm"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: item.surface, color: item.tone }}><Icon size={17} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-[var(--color-text-primary)]">{item.title}</span><span className="mt-1 block truncate text-[10px] text-[var(--color-text-muted)]">{item.description}</span></span><ArrowRight size={14} className="text-[var(--color-text-muted)] transition group-hover:translate-x-0.5" /></Link>; })}</div></section>

    <EmployeeDocumentsCard key={`documents-${employee.employeeId}`} employee={employee} />
  </div>;
}
