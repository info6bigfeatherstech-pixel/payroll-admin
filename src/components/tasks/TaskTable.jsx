import {
  useState,
} from "react";

import {
  Search,
  Pencil,
  Trash2,
  ClipboardList,
  CalendarDays,
  UserRound,
  Users,
  Filter,
  X,
  CheckCircle,
  Clock3,
  AlertCircle,
  Eye,
  Crown,
} from "lucide-react";

const TaskTable = ({
  tasks,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onEdit,
  onDelete,
  onStatusChange,
  onViewDetails,
}) => {
  const filteredTasks = tasks.filter((task) => {
    const searchValue = String(search || "").toLowerCase();

    const assignedEmployees =
      task.assignedEmployees?.length > 0
        ? task.assignedEmployees
        : [
            {
              name: task.employeeName,
              id: task.employeeId,
              department: task.department,
            },
          ];

    const matchesSearch = [
      task.title,
      task.employeeName,
      task.employeeId,
      task.department,
      task.description,
      ...assignedEmployees.flatMap((employee) => [
        employee.name,
        employee.id,
        employee.department,
      ]),
    ].some((value) =>
      String(value || "").toLowerCase().includes(searchValue)
    );

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const priorityStyles = {
    High: "bg-red-50 text-red-700 ring-red-100",
    Medium: "bg-orange-50 text-orange-700 ring-orange-100",
    Low: "bg-green-50 text-green-700 ring-green-100",
  };

  const statusStyles = {
    Pending: "border-orange-100 bg-orange-50 text-orange-700",
    "In Progress": "border-blue-100 bg-blue-50 text-blue-700",
    Completed: "border-green-100 bg-green-50 text-green-700",
  };

  const statusIcons = {
    Pending: AlertCircle,
    "In Progress": Clock3,
    Completed: CheckCircle,
  };

  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-green-100 text-green-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
  ];

  const getInitials = (name) => {
    return String(name || "Employee")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Table Header */}
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Assigned Tasks
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage and track employee and team assignments.
              </p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks or employees..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-64"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-red-500"
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-44"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

          </div>
        </div>

        {/* Result Summary */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-800">
              {filteredTasks.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-800">
              {tasks.length}
            </span>{" "}
            tasks
          </p>

          {(search || statusFilter !== "All") && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
            >
              <X size={14} />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">

          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80">
              {[
                "Task Details",
                "Assigned To",
                "Priority",
                "Due Date",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {filteredTasks.length > 0 ? (
              filteredTasks.map((task, index) => {
                const StatusIcon =
                  statusIcons[task.status] || AlertCircle;

                const assignedEmployees =
                  task.assignedEmployees?.length > 0
                    ? task.assignedEmployees
                    : [
                        {
                          id: task.employeeId,
                          name: task.employeeName,
                          department: task.department,
                        },
                      ];

                const isTeam =
                  task.assignmentType === "team" ||
                  assignedEmployees.length > 1;

                const teamLeader = assignedEmployees.find(
                  (employee) => employee.id === task.teamLeaderId
                );

                return (
                  <tr
                    key={task.id}
                    className="group transition-colors duration-200 hover:bg-blue-50/40"
                  >

                    {/* Task Details */}
                    <td className="px-5 py-4">
                      <div className="max-w-[280px]">
                        <p className="text-sm font-bold text-slate-800 transition group-hover:text-blue-700">
                          {task.title}
                        </p>

                        <p className="mt-1.5 truncate text-xs leading-5 text-slate-500">
                          {task.description || "No description provided"}
                        </p>

                        <span className="mt-2 inline-flex rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                          {isTeam ? "TEAM TASK" : "INDIVIDUAL TASK"}
                        </span>
                      </div>
                    </td>

                    {/* Assigned Employees */}
                    <td className="px-5 py-4">
                      <div className="flex min-w-[190px] items-start gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          {isTeam ? (
                            <Users size={19} />
                          ) : (
                            <UserRound size={19} />
                          )}
                        </div>

                        <div className="min-w-0">
                          {isTeam ? (
                            <>
                              <p className="text-sm font-bold text-slate-700">
                                Team Assignment
                              </p>

                              <p className="mt-1 text-xs font-medium text-blue-600">
                                {assignedEmployees.length} Members
                              </p>

                              {teamLeader && (
                                <p className="mt-1 flex items-center gap-1 text-xs text-amber-600">
                                  <Crown size={12} />
                                  {teamLeader.name}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                                {assignedEmployees[0]?.name || task.employeeName}
                              </p>

                              <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                                {assignedEmployees[0]?.id || task.employeeId}{" "}
                                •{" "}
                                {assignedEmployees[0]?.department || task.department}
                              </p>
                            </>
                          )}

                          <div className="mt-2 flex -space-x-2">
                            {assignedEmployees.slice(0, 4).map(
                              (employee, employeeIndex) => (
                                <div
                                  key={employee.id || employeeIndex}
                                  title={employee.name}
                                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold ${
                                    avatarColors[
                                      employeeIndex % avatarColors.length
                                    ]
                                  }`}
                                >
                                  {getInitials(employee.name)}
                                </div>
                              )
                            )}

                            {assignedEmployees.length > 4 && (
                              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[9px] font-bold text-slate-600">
                                +{assignedEmployees.length - 4}
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    </td>

                    {/* Priority */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-lg px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${
                          priorityStyles[task.priority] ||
                          "bg-slate-50 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {task.priority || "Normal"}
                      </span>
                    </td>

                    {/* Due Date */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-600">
                        <CalendarDays
                          size={15}
                          className="text-slate-400"
                        />
                        {formatDate(task.dueDate)}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <div className="relative inline-flex items-center">

                        <StatusIcon
                          size={14}
                          className="pointer-events-none absolute left-3 text-current"
                        />

                        <select
                          value={task.status}
                          onChange={(e) =>
                            onStatusChange(task.id, e.target.value)
                          }
                          className={`appearance-none rounded-lg border py-2 pl-8 pr-7 text-xs font-bold outline-none transition hover:shadow-sm focus:ring-2 focus:ring-blue-100 ${
                            statusStyles[task.status] ||
                            "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>

                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => onViewDetails?.(task)}
                          title="View Task Details"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 transition-all hover:border-indigo-200 hover:bg-indigo-100 hover:shadow-sm active:scale-95"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => onEdit(task)}
                          title="Edit Task"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 transition-all hover:border-blue-200 hover:bg-blue-100 hover:shadow-sm active:scale-95"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => onDelete(task.id)}
                          title="Delete Task"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition-all hover:border-red-200 hover:bg-red-100 hover:shadow-sm active:scale-95"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })
            ) : (

              <tr>
                <td colSpan="6" className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                    <UserRound size={28} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-700">
                    No Tasks Found
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Try changing your search or status filter.
                  </p>

                  {(search || statusFilter !== "All") && (
                    <button
                      onClick={clearFilters}
                      className="mt-4 rounded-lg bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                    >
                      Clear Filters
                    </button>
                  )}

                </td>
              </tr>

            )}

          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

        <p className="text-xs text-slate-500">
          Displaying{" "}
          <span className="font-bold text-slate-700">
            {filteredTasks.length}
          </span>{" "}
          task records
        </p>

        <p className="text-xs font-medium text-slate-400">
          Task Management System
        </p>

      </div>

    </div>
  );
};

export default TaskTable;