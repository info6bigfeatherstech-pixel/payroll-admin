import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import {
  Users,
  UserCheck,
  UserX,
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  UserRound,
  BriefcaseBusiness,
  CalendarDays,
  Wallet,
  RotateCcw,
  UsersRound,
} from "lucide-react";

import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";

import EmployeeForm from "../components/employees/EmployeeForm";
import EmployeeHistoryModal from "../components/employees/EmployeeHistoryModal";

function Employees() {
  const { employees, setEmployees, departments, role } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.EMPLOYEES_CREATE);
  const canEdit = hasPermission(role, PERMISSIONS.EMPLOYEES_EDIT);
  const canDelete = hasPermission(role, PERMISSIONS.EMPLOYEES_DELETE);
  const canViewProfile = hasPermission(role, PERMISSIONS.EMPLOYEES_VIEW);
  const canViewCompensation = hasPermission(role, PERMISSIONS.EMPLOYEE_COMPENSATION_VIEW);
  const canEditCompensation = hasPermission(role, PERMISSIONS.EMPLOYEE_COMPENSATION_EDIT);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [deleteEmployee, setDeleteEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedback, setFeedback] = useState("");

  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [search, departmentFilter, statusFilter]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  // Statistics
  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active"
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "Inactive"
  ).length;

  const totalDepartments = new Set(
    employees.map((employee) => employee.department)
  ).size;

  // Search and filters
  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchMatch = [
        employee.name,
        employee.employeeId,
        employee.email,
        employee.department,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase())
      );

      const departmentMatch =
        departmentFilter === "All" ||
        employee.department === departmentFilter;

      const statusMatch =
        statusFilter === "All" ||
        employee.status === statusFilter;

      return searchMatch && departmentMatch && statusMatch;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const employeeTableHeaders = [
    "Employee",
    "Employee ID",
    "Department",
    "Designation",
    "Employment Type",
    "Work Location",
    "Reporting Manager",
    "Joining Date",
    ...(canViewCompensation ? ["Salary"] : []),
    "Status",
    "Actions",
  ];

  // Add employee
  const openAddForm = () => {
    setEditingEmployee(null);
    setShowForm(true);
  };

  // Edit employee
  const openEditForm = (employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  // Add or update employee
  const handleSaveEmployee = (formData) => {
    if (editingEmployee) {
      const safeFormData = canEditCompensation
        ? formData
        : { ...formData, salary: editingEmployee.salary };
      setEmployees((prev) =>
        prev.map((employee) =>
          employee.id === editingEmployee.id
            ? { ...employee, ...safeFormData }
            : employee
        )
      );
    } else {
      const newEmployee = {
        ...formData,
        salary: canEditCompensation ? formData.salary : 0,
        id: Date.now(),
        employeeId: `EMP${String(
          Math.max(
            0,
            ...employees.map((employee) =>
              Number(employee.employeeId.replace("EMP", ""))
            )
          ) + 1
        ).padStart(3, "0")}`,
      };

      setEmployees((prev) => [newEmployee, ...prev]);
      setCurrentPage(1);
    }

    setShowForm(false);
    setEditingEmployee(null);
    setFeedback(editingEmployee ? "Employee details updated." : "Employee added to the workspace.");
  };

  // Delete employee
  const handleDeleteEmployee = () => {
    if (!deleteEmployee) return;

    setEmployees((prev) =>
      prev.filter((employee) => employee.id !== deleteEmployee.id)
    );

    setDeleteEmployee(null);
    setCurrentPage(1);
    setFeedback("Employee removed from the workspace.");
  };

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setDepartmentFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const stats = [
    {
      title: "Total Employees",
      value: totalEmployees,
      icon: Users,
      color: "blue",
      description: "All registered employees",
    },
    {
      title: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      color: "green",
      description: "Currently working",
    },
    {
      title: "Inactive Employees",
      value: inactiveEmployees,
      icon: UserX,
      color: "red",
      description: "Not currently active",
    },
    {
      title: "Departments",
      value: totalDepartments,
      icon: Building2,
      color: "purple",
      description: "Departments in records",
    },
  ];

  const statColors = {
    blue: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    green: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    red: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
    purple: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
  };

  const statAccentColors = {
    blue: "bg-[var(--color-accent)]",
    green: "bg-[var(--color-success)]",
    red: "bg-[var(--color-danger)]",
    purple: "bg-[var(--color-info)]",
  };

  const avatarColors = [
    "bg-[var(--color-info-bg)] text-[var(--color-info)]",
    "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  ];

  return (
    <div className="space-y-8">

      {feedback && (
        <div role="status" aria-live="polite" className="fixed right-5 top-20 z-[100] rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-success)] shadow-lg">
          {feedback}
        </div>
      )}

      {/* Page Header */}
      <section className="relative overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-6 sm:p-8">

        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[var(--color-text-secondary)]">
              <UsersRound size={14} />
              WORKFORCE MANAGEMENT
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Employee Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Manage your workforce, employee information, departments and
              employment records from one place.
            </p>
          </div>

          {canCreate && <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg"
          >
            <Plus size={18} />
            Add Employee
          </button>}

        </div>
      </section>

      {/* Statistics */}
      <section>

        <div className="mb-5">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[1.8px] text-[var(--color-text-muted)]">
            At a glance
          </p>

          <h2 className="text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">
            Workforce Overview
          </h2>

          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Employee statistics and department information.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${statColors[stat.color]} transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon size={19} />
                  </div>

                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    Overview
                  </span>
                </div>

                <p className="mt-4 text-[13px] font-medium text-[var(--color-text-secondary)]">
                  {stat.title}
                </p>

                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {stat.value}
                </h3>

                <p className="mt-1.5 text-[11px] text-[var(--color-text-muted)]">
                  {stat.description}
                </p>

                <div
                  className={`absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-300 group-hover:w-full ${statAccentColors[stat.color]}`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Employee Directory */}
      <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

        {/* Directory Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:p-6">

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
                Employee Directory
              </h2>

              <span className="rounded-lg bg-[var(--color-accent-light)] px-2.5 py-1 text-xs font-bold text-[var(--color-accent-dark)]">
                {totalEmployees}
              </span>
            </div>

            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              View and manage your employee records.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
            <Users size={15} className="text-[var(--color-accent-dark)]" />
            {filteredEmployees.length} employees found
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5 lg:flex-row lg:items-center lg:p-6">

          {/* Search */}
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 transition focus-within:border-[var(--color-border-hover)] focus-within:ring-2 focus-within:ring-[var(--color-accent-light)]">
            <Search size={17} className="shrink-0 text-[var(--color-text-muted)]" />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, ID, email or department..."
              className="w-full bg-transparent text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-[var(--color-text-muted)] transition hover:text-[var(--color-text-primary)]"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
              <Filter size={16} />
              Filters
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 text-xs font-medium text-[var(--color-text-secondary)] outline-none transition focus:border-[var(--color-border-hover)] focus:ring-2 focus:ring-[var(--color-accent-light)]"
            >
              <option value="All">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-3 text-xs font-medium text-[var(--color-text-secondary)] outline-none transition focus:border-[var(--color-border-hover)] focus:ring-2 focus:ring-[var(--color-accent-light)]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:bg-[var(--color-accent-light)] hover:text-[var(--color-primary)]"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>

        {/* Employee Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1350px] text-left">

            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
                {employeeTableHeaders.map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {currentEmployees.map((employee, index) => (
                <tr
                  key={employee.id}
                  onClick={() => setViewingEmployee(employee)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setViewingEmployee(employee);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View history for ${employee.name}`}
                  className="group cursor-pointer transition-colors duration-200 hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-accent-dark)]"
                >

                  {/* Employee */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          avatarColors[index % avatarColors.length]
                        }`}
                      >
                        {employee.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </div>

                      <div>
                        <p className="whitespace-nowrap text-sm font-semibold text-[var(--color-text-secondary)] transition group-hover:text-[var(--color-text-primary)]">
                          {employee.name}
                        </p>

                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {employee.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Employee ID */}
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-[var(--color-surface-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                      {employee.employeeId}
                    </span>
                  </td>

                  {/* Department */}
                  <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">
                    {employee.department}
                  </td>

                  {/* Designation */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      <BriefcaseBusiness size={14} className="text-[var(--color-text-muted)]" />
                      {employee.designation}
                    </div>
                  </td>

                  {/* Employment Type */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap rounded-lg bg-[var(--color-info-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--color-info)]">
                      {employee.employmentType || "Full-time"}
                    </span>
                  </td>

                  {/* Work Location */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {employee.workLocation || "Not specified"}
                    </span>
                  </td>

                  {/* Reporting Manager */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                      {employee.reportingManager || "Not assigned"}
                    </span>
                  </td>

                  {/* Joining Date */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-[var(--color-text-secondary)]">
                      <CalendarDays size={14} className="text-[var(--color-text-muted)]" />
                      {new Date(
                        `${employee.joiningDate}T00:00:00`
                      ).toLocaleDateString("en-IN")}
                    </div>
                  </td>

                  {/* Salary */}
                  {canViewCompensation && <td className="px-5 py-4">
                    <div className="flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-[var(--color-text-primary)]">
                      <Wallet size={14} className="text-[var(--color-text-muted)]" />
                      ₹{Number(employee.salary).toLocaleString("en-IN")}
                    </div>
                  </td>}

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        employee.status === "Active"
                          ? "bg-[var(--color-success-bg)] text-[var(--color-success)] ring-1 ring-[var(--color-border)]"
                          : "bg-[var(--color-danger-bg)] text-[var(--color-danger)] ring-1 ring-[var(--color-border)]"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {employee.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      {canEdit && <button
                        onClick={(event) => {
                          event.stopPropagation();
                          openEditForm(employee);
                        }}
                        title="Edit employee"
                        className="rounded-lg p-2 text-[var(--color-info)] transition hover:bg-[var(--color-info-bg)]"
                      >
                        <Pencil size={16} />
                      </button>}

                      {canDelete && <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setDeleteEmployee(employee);
                        }}
                        title="Delete employee"
                        className="rounded-lg p-2 text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)]"
                      >
                        <Trash2 size={16} />
                      </button>}
                    </div>
                  </td>
                </tr>
              ))}

              {currentEmployees.length === 0 && (
                <tr>
                  <td colSpan={employeeTableHeaders.length} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                      <UserRound size={24} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
                      No employees found
                    </p>

                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      Try changing your search or filters.
                    </p>

                    <button
                      onClick={resetFilters}
                      className="mt-4 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:text-[var(--color-primary)] hover:underline"
                    >
                      Clear all filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-4 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">

          <p className="text-xs text-[var(--color-text-muted)]">
            Showing{" "}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {filteredEmployees.length === 0 ? 0 : startIndex + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {Math.min(startIndex + itemsPerPage, filteredEmployees.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[var(--color-text-primary)]">
              {filteredEmployees.length}
            </span>{" "}
            employees
          </p>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[var(--color-text-secondary)]">
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                disabled={currentPage >= totalPages || totalPages === 0}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Add/Edit Modal */}
      {showForm && (
        createPortal(<EmployeeForm
          employee={editingEmployee}
          departments={departments}
          canViewCompensation={canViewCompensation}
          canEditCompensation={canEditCompensation}
          onClose={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
          onSave={handleSaveEmployee}
        />, document.body)
      )}

      {/* Delete Confirmation Modal */}
      {canDelete && deleteEmployee && (
        createPortal(<div className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-xl">
          <div className="w-full max-w-md rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-danger-bg)] text-[var(--color-danger)]">
                  <Trash2 size={19} />
                </div>

                <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
                  Delete Employee
                </h3>
              </div>

              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-xl p-2 text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                aria-label="Close delete dialog"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-5 text-sm leading-6 text-[var(--color-text-secondary)]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[var(--color-text-primary)]">
                {deleteEmployee.name}
              </span>
              ? This will remove the employee from this demo list.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteEmployee}
                className="rounded-xl bg-[var(--color-danger)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 hover:shadow-md"
              >
                Delete Employee
              </button>
            </div>
          </div>
        </div>, document.body)
      )}

      {viewingEmployee && createPortal(
        <EmployeeHistoryModal
          employee={viewingEmployee}
          canViewProfile={canViewProfile}
          canViewCompensation={canViewCompensation}
          onClose={() => setViewingEmployee(null)}
        />,
        document.body,
      )}

    </div>
  );
}

export default Employees;
