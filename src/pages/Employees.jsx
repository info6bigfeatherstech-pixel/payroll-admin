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
} from "lucide-react";

import {
  employeeData,
  departments,
} from "../data/dummyData";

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
        value.toLowerCase().includes(search.toLowerCase())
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
  const totalPages = Math.ceil(
    filteredEmployees.length / itemsPerPage
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const currentEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const openAddForm = () => {
    setEditingEmployee(null);
    setShowForm(true);
  };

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
            : employee
        )
      );
    } else {
      const newEmployee = {
        ...formData,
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
  };

  // Delete employee
  const handleDeleteEmployee = () => {
    if (!deleteEmployee) return;

    setEmployees((prev) =>
      prev.filter(
        (employee) => employee.id !== deleteEmployee.id
      )
    );

    setDeleteEmployee(null);
    setCurrentPage(1);
  };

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
      description: "Active departments in records",
    },
  ];

  const statColors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Employee Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your employees and their employment information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
        >
          <Plus size={18} />
          Add Employee
        </button>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-slate-100 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${statColors[stat.color]}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h3 className="mt-1 text-3xl font-bold text-slate-800">
                {stat.value}
              </h3>

              <p className="mt-2 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}

      </div>

      {/* Employee Table Container */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-card">

        {/* Table Heading */}
        <div className="border-b border-slate-100 p-5">
          <h3 className="text-base font-bold text-slate-800">
            All Employees
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            View and manage your employee directory.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 lg:flex-row lg:items-center">

          <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5">
            <Search size={17} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search name, ID, email or department..."
              className="w-full text-sm outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter size={16} />
              Filters
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-primary"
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
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-primary"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <button
              onClick={resetFilters}
              className="text-sm font-medium text-primary hover:underline"
            >
              Reset
            </button>

          </div>
        </div>

        {/* Employee Table */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[950px] text-left">

            <thead className="bg-slate-50">
              <tr>
                {[
                  "Employee",
                  "Employee ID",
                  "Department",
                  "Designation",
                  "Joining Date",
                  "Salary",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {currentEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className="transition hover:bg-slate-50"
                >

                  {/* Employee */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                        {employee.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")}
                      </div>

                      <div>
                        <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                          {employee.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {employee.email}
                        </p>
                      </div>

                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-600">
                    {employee.employeeId}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {employee.department}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {employee.designation}
                  </td>

                  <td className="px-5 py-4 text-sm text-slate-600">
                    {new Date(
                      `${employee.joiningDate}T00:00:00`
                    ).toLocaleDateString("en-IN")}
                  </td>

                  <td className="px-5 py-4 text-sm font-medium text-slate-700">
                    ₹{Number(employee.salary).toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        employee.status === "Active"
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {employee.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">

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
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {currentEmployees.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No employees found. Try changing your filters.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-xs text-slate-500">
            Showing{" "}
            {filteredEmployees.length === 0 ? 0 : startIndex + 1}
            {" "}to{" "}
            {Math.min(startIndex + itemsPerPage, filteredEmployees.length)}
            {" "}of {filteredEmployees.length} employees
          </p>

          <div className="flex items-center gap-2">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage >= totalPages || totalPages === 0}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>

          </div>
        </div>

      </div>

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
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">
                Delete Employee
              </h3>

              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">
                {deleteEmployee.name}
              </span>
              ? This will remove the employee from this demo list.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => setDeleteEmployee(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteEmployee}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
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