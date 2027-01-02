import PageHeader from "../components/PageHeader";
import { employeeStatus } from "../routes/employeeLinks";
import { useEffect, useState } from "react";
import DirectoryDialog, { FormActions } from "../components/DirectoryDialog";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  CalendarClock,
  Building2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
  UserRound,
  UserCheck,
  X,
  Pencil,
} from "lucide-react";
import ShiftDialog from "../components/ShiftDialog";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, ROLES, hasPermission, canManageIdentity } from "../auth/permissions";
import LinkLoginDialog from "../components/employees/LinkLoginDialog";
import { useDispatch } from "react-redux";
import { saveRecord, useRecordsQuery, useSearch } from "../services/workforce";
import { useDesignationOptionsQuery } from "../services/directoryApi";
import { useGetDepartmentOptionsQuery } from "../services/departmentApi";
import { getApiErrorMessage } from "../utils/apiError";
import EmployeeCrudForm from "../components/employees/EmployeeCrudForm";

const EMPLOYEE_PAGE_SIZE = 20;
const EMPTY_EMPLOYEES = [];
const EMPTY_DEPARTMENTS = [];

function employeeName(employee) {
  return `${employee.firstName} ${employee.lastName}`.trim();
}

function employeeDepartment(employee) {
  return employee.department?.name || "Unassigned";
}

function Employees() {
  const { role, user } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.EMPLOYEES_CREATE);
  const canEdit = hasPermission(role, PERMISSIONS.EMPLOYEES_EDIT);
  const canDelete = hasPermission(role, PERMISSIONS.EMPLOYEES_DELETE);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const openEmployee = id => navigate({
    pathname: "/employees/" + encodeURIComponent(id),
    search: params.toString(),
  });
  const [params, setParams] = useSearchParams();
  const editId = canEdit && params.get("edit");
  const [localDialog, setDialog] = useState(null);
  const dialog = editId ? { mode: "edit", id: editId } : localDialog;
  function closeEmployeeForm() {
    setDialog(null);
    if (editId) {
      const next = new URLSearchParams(params);
      next.delete("edit");
      setParams(next, { replace: true });
    }
  }
  const [deactivating, setDeactivating] = useState(false);
  const [designationId, setDesignationId] = useState("");
  const status = employeeStatus(params);
  function setStatus(value) {
    const next = new URLSearchParams(params);
    if (value) next.set("isActive", value);
    else next.delete("isActive");
    setParams(next, { replace: true });
  }
  const { data: jobs = [] } = useDesignationOptionsQuery();
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const term = useSearch(search);
  const [deleteEmployee, setDeleteEmployee] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [feedback, setFeedback] = useState("");

  const {
    currentData: employeeResponse,
    error: employeeError,
    isError: employeesFailed,
    isFetching: employeesFetching,
    isLoading: employeesLoading,
    refetch: refetchEmployees,
  } = useRecordsQuery({
    type: "TeamEmployee", page: currentPage, pageSize: EMPLOYEE_PAGE_SIZE,
    ...(term && { search: term }),
    ...(departmentFilter !== "All" && { departmentId: departmentFilter }),
    ...(designationId && { designationId }),
    ...(status && { isActive: status }),
  });
  const {
    data: departmentResponse,
    error: departmentError,
    isError: departmentsFailed,
    isLoading: departmentsLoading,
    refetch: refetchDepartments,
  } = useGetDepartmentOptionsQuery();

  const employees = employeeResponse?.data ?? EMPTY_EMPLOYEES;
  const departments = departmentResponse?.data ?? EMPTY_DEPARTMENTS;
  const apiPagination = employeeResponse?.meta;

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const totalPages = apiPagination?.totalPages ?? 1;

  const totalEmployees = apiPagination?.total ?? 0;
  const totalDepartments = departmentResponse?.pagination?.total ?? departments.length;
  const assignedEmployees = employees.filter((employee) => employee.department).length;

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      description: "Matching current filters",
      icon: Users,
      tone: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    },
    {
      title: "Departments",
      value: totalDepartments,
      description: "Available for assignment",
      icon: Building2,
      tone: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
    },
    {
      title: "Employees on this page",
      value: employees.length,
      description: "Loaded from the current API page",
      icon: UserRound,
      tone: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    },
    {
      title: "With a department",
      value: assignedEmployees,
      description: "In the current API page",
      icon: UserCheck,
      tone: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    },
  ];

  const resetFilters = () => {
    setSearch("");
    setDepartmentFilter("All");
    setDesignationId("");
    setStatus("");
    setCurrentPage(1);
  };

  const handleDeleteEmployee = async () => {
    if (!deleteEmployee || !canManageIdentity(role, deleteEmployee) || deactivating) return;
    setDeleteError("");
    try {
      setDeactivating(true);
      await saveRecord(dispatch, "TeamEmployee", deleteEmployee.id, undefined, "deactivate");
      setDeleteEmployee(null);
      setCurrentPage(1);
      setFeedback("Employee deactivated.");
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-8">
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-20 z-[100] rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-success)] shadow-lg"
        >
          {feedback}
        </div>
      )}

      <PageHeader section="Workforce management" icon={Users}
        title="Employee Management"
        description="Manage employee records and department assignments.">
        {canCreate && (
            <button
              type="button"
              onClick={() => setDialog({ mode: "add" })}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)]"
            >
              <Plus size={18} />
              Add Employee
            </button>
          )}
      </PageHeader>

      <section>
        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-muted)]">
            At a glance
          </p>
          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Workforce Overview
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Statistics reflect records returned by the employee and department APIs.
          </p>
        </div>
        <div className="stats-grid grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm transition sm:p-4 hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className={`lg:hidden flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
                  <Icon size={19} />
                </span>
                <p className="stat-label mt-2 text-xs sm:mt-4 sm:text-[13px] font-medium text-[var(--color-text-secondary)]">
                  {stat.title}
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {stat.value}
                </h3>
                <p title={stat.description} className="stat-detail mt-1.5 hidden text-[11px] sm:block text-[var(--color-text-muted)]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="directory-title"><Users /> Employee Directory
              </h2>
              <span className="rounded-lg bg-[var(--color-accent-light)] px-2.5 py-1 text-xs font-bold text-[var(--color-accent-dark)]">
                {totalEmployees}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Select an employee to view their details.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
            <Users size={15} className="text-[var(--color-accent-dark)]" />
            {employees.length} employees on this page
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl bg-[var(--color-surface-secondary)] m-3 p-3 sm:m-5 sm:p-4">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 focus-within:ring-2 focus-within:ring-[var(--color-accent-light)]">
            <Search size={17} className="shrink-0 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              maxLength={80} placeholder="Search name, code or email..."
              aria-label="Search employees"
              className="w-full bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                aria-label="Clear search"
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3">
            <span className="col-span-full flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
              <Filter size={16} />
              Filters
            </span>
            <select
              value={departmentFilter}
              onChange={(event) => {
                setDepartmentFilter(event.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by department"
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 text-xs font-medium text-[var(--color-text-secondary)] outline-none focus:ring-2 focus:ring-[var(--color-accent-light)]"
            >
              <option value="All">All Departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            <select aria-label="Filter by designation" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs"
              value={designationId} onChange={e => { setDesignationId(e.target.value); setCurrentPage(1); }}>
              <option value="">All designations</option>
              {jobs.map(job => <option key={job.id} value={job.id}>{job.name}</option>)}
            </select>
            <select aria-label="Filter by status" className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs"
              value={status} onChange={e => { setStatus(e.target.value); setCurrentPage(1); }}>
              <option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option>
            </select>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:bg-[var(--color-accent-light)]"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>

        {departmentsFailed && (
          <div role="alert" className="m-5 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
            <span>{getApiErrorMessage(departmentError, "Could not load departments.")}</span>
            <button type="button" onClick={refetchDepartments} className="ml-3 font-semibold underline">
              Retry
            </button>
          </div>
        )}
        {employeesFailed && (
          <div role="alert" className="m-5 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
            <span>{getApiErrorMessage(employeeError, "Could not load employees.")}</span>
            <button type="button" onClick={refetchEmployees} className="ml-3 font-semibold underline">
              Retry
            </button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                {["Employee", "Employee Code", "Department", "Created", "Actions"].map((heading) => (
                  <th key={heading} className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {employeesLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center text-sm text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-2" role="status">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent-dark)]" />
                      Loading employees…
                    </span>
                  </td>
                </tr>
              ) : employees.map((employee, index) => (
                <tr
                  key={employee.id}
                  onClick={() => openEmployee(employee.id)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) return;
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      openEmployee(employee.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View details for ${employeeName(employee)}`}
                  className="group cursor-pointer transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent-dark)]"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${[
                        "bg-[var(--color-info-bg)] text-[var(--color-info)]",
                        "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
                        "bg-[var(--color-success-bg)] text-[var(--color-success)]",
                        "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
                      ][index % 4]}`}>
                        {employeeName(employee).split(/\s+/).map((part) => part[0]).join("").slice(0, 2)}
                      </span>
                      <span>
                        <span className="block whitespace-nowrap text-sm font-semibold text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]">
                          {employeeName(employee)}
                        </span>
                        <span className="mt-1 block text-xs text-[var(--color-text-muted)]">
                          {employee.email}{!employee.isActive && " (Inactive)"}
                        </span>
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-[var(--color-surface-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                      {employee.employeeCode}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                    {employeeDepartment(employee)}<div className="text-xs">{employee.designation?.name}</div>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-[var(--color-text-secondary)]">
                    {employee.createdAt ? new Date(employee.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      {employee.isActive && hasPermission(role, PERMISSIONS.SHIFTS_MANAGE) && (
                        <button type="button" title="Assign shift" aria-label={"Assign shift to " + employeeName(employee)}
                          className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-accent-light)]"
                          onClick={event => {
                            event.stopPropagation();
                            setDialog({ mode: "assign", employee });
                          }}>
                          <CalendarClock size={16} />
                        </button>
                      )}
                      {canEdit && employee.isActive && !employee.user && (
                        <div className="flex flex-col items-start gap-1">
                          <button className="whitespace-nowrap text-xs font-semibold" onClick={event => {
                            event.stopPropagation();
                            setDialog({ mode: "login", id: employee.id });
                          }}>Create login</button>
                          {role === ROLES.SUPER_ADMIN && (
                            <button type="button" className="whitespace-nowrap text-xs font-semibold text-[var(--color-accent-dark)] hover:underline"
                              onClick={event => {
                                event.stopPropagation();
                                setDialog({ mode: "link", employee });
                              }}>Link Existing User</button>
                          )}
                        </div>
                      )}
                      {canEdit && (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setDialog({ mode: "edit", id: employee.id });
                          }}
                          aria-label={`Edit ${employeeName(employee)}`}
                          className="rounded-lg p-2 text-[var(--color-info)] transition hover:bg-[var(--color-info-bg)]"
                        >
                          <Pencil size={16} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!canDelete) return;
                          setDeleteError("");
                          setDeleteEmployee(employee);
                        }}
                        disabled={!canDelete || !canManageIdentity(role, employee) || !employee.isActive || employee.user?.id === user.id || deactivating}
                        aria-label={`Deactivate ${employeeName(employee)}`}
                        title={canDelete && canManageIdentity(role, employee) ? "Deactivate employee" : "You do not have permission to deactivate employees"}
                        className="rounded-lg p-2 text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!employeesLoading && !employeesFailed && employees.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                      <UserRound size={24} />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                      {employees.length === 0 ? "No employees yet" : "No employees found"}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {employees.length === 0
                        ? "Create an employee to get started."
                        : "Try changing your search or filters."}
                    </p>
                    {(search || designationId || status || departmentFilter !== "All") && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-4 text-xs font-semibold text-[var(--color-accent-dark)] hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!employeesLoading && !employeesFailed && (
          <div className="flex flex-col justify-between gap-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <p className="text-xs text-[var(--color-text-muted)]">
              Showing {employees.length} of {totalEmployees} employees.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={employeesFetching || currentPage === 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  aria-label="Previous employee page"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  disabled={employeesFetching || currentPage >= totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  aria-label="Next employee page"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </div>
        )}
        {employeesFetching && !employeesLoading && (
          <p role="status" className="border-t border-[var(--color-border)] px-5 py-2 text-xs text-[var(--color-text-muted)]">
            Refreshing employee records…
          </p>
        )}
      </section>

      {dialog?.mode === "assign" && <ShiftDialog {...dialog} onClose={() => setDialog(null)}
        onSaved={() => { setDialog(null); setFeedback("Shift assigned."); }} />}
      {dialog?.mode === "link" && role === ROLES.SUPER_ADMIN && (
        <LinkLoginDialog employee={dialog.employee} onClose={() => setDialog(null)}
          onLinked={() => {
            setFeedback("Login linked to " + employeeName(dialog.employee) + ".");
            setDialog(null);
          }} />
      )}
      {dialog && !["assign", "link"].includes(dialog.mode) && <EmployeeCrudForm key={dialog.id ?? "new"} {...dialog}
        departments={departments}
        departmentsLoading={departmentsLoading}
        departmentsError={departmentsFailed ? getApiErrorMessage(departmentError, "Could not load departments.") : ""}
        onClose={closeEmployeeForm}
        onSaved={() => {
          if (dialog.mode === "add") resetFilters();
          setFeedback(dialog.mode === "login" ? "Login created." : "Employee saved.");
          closeEmployeeForm();
        }}
      />}

      {canDelete && deleteEmployee && (
        <DirectoryDialog title="Deactivate Employee" section="Workforce management" icon={Trash2}
          busy={deactivating} onClose={() => setDeleteEmployee(null)}>
          <div className="dialog-content space-y-4">
            <p>Deactivate <strong>{employeeName(deleteEmployee)}</strong>? This also disables their linked login. Employee records are retained.</p>
            {deleteError && <p role="alert">{deleteError}</p>}
          </div>
          <FormActions danger busy={deactivating} onClose={() => setDeleteEmployee(null)} onConfirm={handleDeleteEmployee}>
            {deactivating ? "Deactivating..." : "Deactivate Employee"}
          </FormActions>
        </DirectoryDialog>
      )}


    </div>
  );
}

export default Employees;
