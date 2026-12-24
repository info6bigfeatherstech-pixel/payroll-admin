import {
  Eye,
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
  Crown,
} from "lucide-react";

const TaskTable = ({
  tasks,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  onViewDetails,
  onEdit,
  onDelete,
  onStatusChange,
  canEdit = true,
  canDelete = true,
  canUpdateStatus = true,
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
    High: "bg-[var(--color-danger-bg)] text-[var(--color-danger)] ring-[var(--color-danger)]/20",
    Medium: "bg-[var(--color-warning-bg)] text-[var(--color-warning)] ring-[var(--color-warning)]/20",
    Low: "bg-[var(--color-success-bg)] text-[var(--color-success)] ring-[var(--color-success)]/20",
  };

  const statusStyles = {
    Pending:
      "border-[var(--color-warning)]/25 bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "In Progress":
      "border-[var(--color-info)]/25 bg-[var(--color-info-bg)] text-[var(--color-info)]",
    Completed:
      "border-[var(--color-success)]/25 bg-[var(--color-success-bg)] text-[var(--color-success)]",
  };

  const statusIcons = {
    Pending: AlertCircle,
    "In Progress": Clock3,
    Completed: CheckCircle,
  };

  const avatarColors = [
    "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    "bg-[var(--color-info-bg)] text-[var(--color-info)]",
    "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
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

  const searchInputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 pl-10 pr-9 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15 sm:w-64";

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

      {/* Table Header */}
      <div className="border-b border-[var(--color-border)] p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                Assigned Tasks
              </h2>

              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Manage and track employee and team assignments.
              </p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks or employees..."
                className={searchInputClass}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition hover:text-[var(--color-danger)]"
                  title="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 pl-10 pr-9 text-sm font-medium text-[var(--color-text-secondary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15 sm:w-44"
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
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-secondary)] px-4 py-3">
          <p className="text-xs text-[var(--color-text-secondary)]">
            Showing{" "}
            <span className="font-bold text-[var(--color-text-primary)]">
              {filteredTasks.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-[var(--color-text-primary)]">
              {tasks.length}
            </span>{" "}
            tasks
          </p>

          {(search || statusFilter !== "All") && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:text-[var(--color-primary)]"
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
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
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
                  className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-secondary)]"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">

            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => {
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
                    className="group transition-colors duration-200 hover:bg-[var(--color-surface-secondary)]"
                  >

                    {/* Task Details */}
                    <td className="px-5 py-4">
                      <div className="max-w-[280px]">
                        <p className="text-sm font-bold text-[var(--color-text-primary)] transition group-hover:text-[var(--color-accent-dark)]">
                          {task.title}
                        </p>

                        <p className="mt-1.5 truncate text-xs leading-5 text-[var(--color-text-muted)]">
                          {task.description || "No description provided"}
                        </p>

                        <span className="mt-2 inline-flex rounded-md bg-[var(--color-surface-hover)] px-2 py-1 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                          {isTeam ? "TEAM TASK" : "INDIVIDUAL TASK"}
                        </span>
                      </div>
                    </td>

                    {/* Assigned Employees */}
                    <td className="px-5 py-4">
                      <div className="flex min-w-[190px] items-start gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
                          {isTeam ? (
                            <Users size={19} />
                          ) : (
                            <UserRound size={19} />
                          )}
                        </div>

                        <div className="min-w-0">
                          {isTeam ? (
                            <>
                              <p className="text-sm font-bold text-[var(--color-text-primary)]">
                                Team Assignment
                              </p>

                              <p className="mt-1 text-xs font-medium text-[var(--color-accent-dark)]">
                                {assignedEmployees.length} Members
                              </p>

                              {teamLeader && (
                                <p className="mt-1 flex items-center gap-1 text-xs text-[var(--color-warning)]">
                                  <Crown size={12} />
                                  {teamLeader.name}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              <p className="whitespace-nowrap text-sm font-semibold text-[var(--color-text-primary)]">
                                {assignedEmployees[0]?.name || task.employeeName}
                              </p>

                              <p className="mt-1 whitespace-nowrap text-xs text-[var(--color-text-muted)]">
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
                                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--color-surface)] text-[9px] font-bold ${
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
                              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-surface-hover)] text-[9px] font-bold text-[var(--color-text-secondary)]">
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
                          "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] ring-[var(--color-border)]"
                        }`}
                      >
                        {task.priority || "Normal"}
                      </span>
                    </td>

                    {/* Due Date */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 whitespace-nowrap text-sm text-[var(--color-text-secondary)]">
                        <CalendarDays
                          size={15}
                          className="text-[var(--color-text-muted)]"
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

                        {canUpdateStatus ? <select
                          value={task.status}
                          onChange={(e) =>
                            onStatusChange(task.id, e.target.value)
                          }
                          className={`appearance-none rounded-lg border py-2 pl-8 pr-7 text-xs font-bold outline-none transition hover:shadow-sm focus:ring-2 focus:ring-[var(--color-accent)]/20 ${
                            statusStyles[task.status] ||
                            "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"
                          }`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select> : <span className={`rounded-lg px-3 py-2 text-xs font-bold ${statusStyles[task.status] || "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>{task.status}</span>}

                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => onViewDetails?.(task)}
                          title="View Task Details"
                          aria-label={`View details for ${task.title}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] active:scale-95"
                        >
                          <Eye size={16} />
                        </button>

                        {canEdit && <button
                          onClick={() => onEdit(task)}
                          title="Edit Task"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-accent)]/40 bg-[var(--color-accent-light)] text-[var(--color-accent-dark)] transition-all hover:border-[var(--color-accent)] hover:shadow-sm active:scale-95"
                        >
                          <Pencil size={16} />
                        </button>}

                        {canDelete && <button
                          onClick={() => onDelete(task.id)}
                          title="Delete Task"
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger-bg)] text-[var(--color-danger)] transition-all hover:border-[var(--color-danger)]/50 hover:shadow-sm active:scale-95"
                        >
                          <Trash2 size={16} />
                        </button>}

                      </div>
                    </td>

                  </tr>
                );
              })
            ) : (

              <tr>
                <td colSpan="6" className="px-5 py-16 text-center">

                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
                    <UserRound size={28} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-[var(--color-text-primary)]">
                    No Tasks Found
                  </h3>

                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Try changing your search or status filter.
                  </p>

                  {(search || statusFilter !== "All") && (
                    <button
                      onClick={clearFilters}
                      className="mt-4 rounded-lg bg-[var(--color-accent-light)] px-4 py-2 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:bg-[var(--color-accent-soft)]"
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
      <div className="flex flex-col gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)]/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

        <p className="text-xs text-[var(--color-text-secondary)]">
          Displaying{" "}
          <span className="font-bold text-[var(--color-text-primary)]">
            {filteredTasks.length}
          </span>{" "}
          task records
        </p>

        <p className="text-xs font-medium text-[var(--color-text-muted)]">
          Task Management System
        </p>

      </div>

    </div>
  );
};

export default TaskTable;
