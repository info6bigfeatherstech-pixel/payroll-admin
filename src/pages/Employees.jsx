import { useMemo, useState } from "react";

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

import { employeeData, departments } from "../data/dummyData";

import EmployeeForm from "../components/employees/EmployeeForm";

function Employees() {
  const [employees, setEmployees] = useState(employeeData);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteEmployee, setDeleteEmployee] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 6;

  // Statistics
  const totalEmployees = employees.length;

  const activeEmployees = employees.filter(
    (employee) => employee.status === "Active",
  ).length;

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === "Inactive",
  ).length;

  const totalDepartments = new Set(
    employees.map((employee) => employee.department),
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
          .includes(search.toLowerCase()),
      );

      const departmentMatch =
        departmentFilter === "All" || employee.department === departmentFilter;

      const statusMatch =
        statusFilter === "All" || employee.status === statusFilter;

      return searchMatch && departmentMatch && statusMatch;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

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
      setEmployees((prev) =>
        prev.map((employee) =>
          employee.id === editingEmployee.id
            ? { ...employee, ...formData }
            : employee,
        ),
      );
    } else {
      const newEmployee = {
        ...formData,
        id: Date.now(),
        employeeId: `EMP${String(
          Math.max(
            0,
            ...employees.map((employee) =>
              Number(employee.employeeId.replace("EMP", "")),
            ),
          ) + 1,
        ).padStart(3, "0")}`,
      };

      setEmployees((prev) => [newEmployee, ...prev]);
      setCurrentPage(1);
    }

    setShowForm(false);
    setEditingEmployee(null);
  };

  // Delete employee
  const handleDeleteEmployee = () => {
    if (!deleteEmployee) return;

    setEmployees((prev) =>
      prev.filter((employee) => employee.id !== deleteEmployee.id),
    );

    setDeleteEmployee(null);
    setCurrentPage(1);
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
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-rose-50 text-rose-600",
    purple: "bg-violet-50 text-violet-600",
  };

  const avatarColors = [
    "bg-blue-50 text-blue-700",
    "bg-violet-50 text-violet-700",
    "bg-emerald-50 text-emerald-700",
    "bg-amber-50 text-amber-700",
    "bg-rose-50 text-rose-700",
  ];

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <UsersRound size={14} />
              Workforce Management
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Employee Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your workforce, employee information, departments and
              employment records.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark hover:shadow-md"
          >
            <Plus size={18} />
            Add Employee
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Workforce Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Employee statistics and department information
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${statColors[stat.color]} transition-transform group-hover:scale-110`}
                  >
                    <Icon size={23} />
                  </div>

                  <span className="text-xs font-medium text-slate-400">
                    Overview
                  </span>
                </div>

                <p className="mt-5 text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>

                <div
                  className={`absolute bottom-0 left-0 h-[3px] w-0 transition-all duration-300 group-hover:w-full ${
                    stat.color === "blue"
                      ? "bg-blue-500"
                      : stat.color === "green"
                        ? "bg-emerald-500"
                        : stat.color === "red"
                          ? "bg-rose-500"
                          : "bg-violet-500"
                  }`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Employee Directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        {/* Directory Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-800">
                Employee Directory
              </h2>

              <span className="rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">
                {totalEmployees}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-400">
              View and manage your employee records
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Users size={15} className="text-blue-600" />
            {filteredEmployees.length} employees found
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/50 p-5 lg:flex-row lg:items-center lg:p-6">
          {/* Search */}
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50">
            <Search size={17} className="shrink-0 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, ID, email or department..."
              className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Filter size={16} />
              Filters
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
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
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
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
              <tr className="border-b border-slate-100 bg-slate-50/80">
                {[
                  "Employee",
                  "Employee ID",
                  "Department",
                  "Designation",
                  "Employment Type",
                  "Work Location",
                  "Reporting Manager",
                  "Joining Date",
                  "Salary",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {currentEmployees.map((employee, index) => (
                <tr
                  key={employee.id}
                  className="group transition-colors hover:bg-blue-50/30"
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
                        <p className="whitespace-nowrap text-sm font-semibold text-slate-700 transition group-hover:text-blue-700">
                          {employee.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {employee.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Employee ID */}
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                      {employee.employeeId}
                    </span>
                  </td>

                  {/* Department */}
                  <td className="px-5 py-4 text-sm text-slate-600">
                    {employee.department}
                  </td>

                  {/* Designation */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BriefcaseBusiness size={14} className="text-slate-400" />
                      {employee.designation}
                    </div>
                  </td>

                  {/* Joining Date */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-600">
                      <CalendarDays size={14} className="text-slate-400" />
                      {new Date(
                        `${employee.joiningDate}T00:00:00`,
                      ).toLocaleDateString("en-IN")}
                    </div>
                  </td>

                  {/* Employment Type */}
                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                      {employee.employmentType || "Full-time"}
                    </span>
                  </td>

                  {/* Work Location */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap text-sm text-slate-600">
                      {employee.workLocation || "Not specified"}
                    </span>
                  </td>

                  {/* Reporting Manager */}
                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap text-sm text-slate-600">
                      {employee.reportingManager || "Not assigned"}
                    </span>
                  </td>

                  {/* Salary */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1 text-sm font-semibold text-slate-700">
                      <Wallet size={14} className="text-slate-400" />₹
                      {Number(employee.salary).toLocaleString("en-IN")}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                        employee.status === "Active"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {employee.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditForm(employee)}
                        title="Edit employee"
                        className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => setDeleteEmployee(employee)}
                        title="Delete employee"
                        className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {currentEmployees.length === 0 && (
                <tr>
                  <td colSpan="11" className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
                      <UserRound size={24} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No employees found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filters.
                    </p>

                    <button
                      onClick={resetFilters}
                      className="mt-4 text-xs font-semibold text-blue-600 hover:underline"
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
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredEmployees.length === 0 ? 0 : startIndex + 1}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-slate-700">
              {Math.min(startIndex + itemsPerPage, filteredEmployees.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {filteredEmployees.length}
            </span>{" "}
            employees
          </p>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-500">
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                disabled={currentPage >= totalPages || totalPages === 0}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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
        <EmployeeForm
          employee={editingEmployee}
          onClose={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
          onSave={handleSaveEmployee}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteEmployee && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Trash2 size={19} />
                </div>

                <h3 className="text-lg font-bold text-slate-800">
                  Delete Employee
                </h3>
              </div>

              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close delete dialog"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {deleteEmployee.name}
              </span>
              ? This will remove the employee from this demo list.
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteEmployee}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Delete Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
