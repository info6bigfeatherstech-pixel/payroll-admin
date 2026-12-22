import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  AlertCircle,
  UserRound,
  Users,
  Pencil,
  Trash2,
  GripVertical,
  ClipboardList,
  ListChecks,
  MessageSquare,
} from "lucide-react";

const TaskBoard = ({
  tasks,
  search,
  statusFilter,
  onViewDetails,
  onEdit,
  onDelete,
  onStatusChange,
  canEdit = true,
  canDelete = true,
  canUpdateStatus = true,
}) => {
  const columns = [
    {
      title: "To Do",
      status: "Pending",
      icon: AlertCircle,
      color: "text-[var(--color-warning)]",
      bg: "bg-[var(--color-warning-bg)]",
      border: "border-[var(--color-warning)]/25",
      lane: "border-l-[var(--color-warning)]",
    },
    {
      title: "In Progress",
      status: "In Progress",
      icon: Clock3,
      color: "text-[var(--color-accent-dark)]",
      bg: "bg-[var(--color-accent-light)]",
      border: "border-[var(--color-accent)]/35",
      lane: "border-l-[var(--color-accent)]",
    },
    {
      title: "Completed",
      status: "Completed",
      icon: CheckCircle2,
      color: "text-[var(--color-success)]",
      bg: "bg-[var(--color-success-bg)]",
      border: "border-[var(--color-success)]/25",
      lane: "border-l-[var(--color-success)]",
    },
  ];

  const priorityStyles = {
    High: "bg-red-50 text-red-700 border-red-100",
    Medium: "bg-orange-50 text-orange-700 border-orange-100",
    Low: "bg-green-50 text-green-700 border-green-100",
  };

  const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-green-100 text-green-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
  ];

  const getEmployees = (task) => {
    if (task.assignedEmployees?.length) {
      return task.assignedEmployees;
    }

    return [
      {
        id: task.employeeId,
        name: task.employeeName,
        department: task.department,
      },
    ];
  };

  const getInitials = (name) =>
    String(name || "Employee")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const getDueDateInfo = (date, status) => {
    if (!date) {
      return {
        label: "No due date",
        color: "text-slate-500",
        bg: "bg-slate-50",
      };
    }

    const dueDate = new Date(`${date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (status === "Completed") {
      return {
        label: dueDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        color: "text-green-600",
        bg: "bg-green-50",
      };
    }

    if (dueDate < today) {
      return {
        label: "Overdue",
        color: "text-red-600",
        bg: "bg-red-50",
      };
    }

    if (dueDate.getTime() === today.getTime()) {
      return {
        label: "Due Today",
        color: "text-orange-600",
        bg: "bg-orange-50",
      };
    }

    return {
      label: dueDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      color: "text-blue-600",
      bg: "bg-blue-50",
    };
  };

  const formatDate = (date) => {
    if (!date) return "No due date";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  const filteredTasks = tasks.filter((task) => {
    const employees = getEmployees(task);
    const searchValue = String(search || "").toLowerCase();

    const matchesSearch = [
      task.title,
      task.description,
      task.employeeName,
      task.employeeId,
      task.department,
      ...employees.flatMap((employee) => [
        employee.name,
        employee.id,
        employee.department,
      ]),
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(searchValue),
    );

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleDragStart = (event, taskId) => {
    event.dataTransfer.setData("taskId", String(taskId));
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = (event, newStatus) => {
    event.preventDefault();
    if (!canUpdateStatus) return;

    const taskId = event.dataTransfer.getData("taskId");

    if (!taskId) return;

    const task = tasks.find((item) => String(item.id) === taskId);

    if (task && task.status !== newStatus) {
      onStatusChange(task.id, newStatus);
    }
  };

  const getProgress = (task) => {
    if (task.status === "Completed") return 100;

    return Math.min(100, Math.max(0, Number(task.progress) || 0));
  };

  return (
    <div className="space-y-5">
      {/* Board Summary */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Task Board</h2>
          <p className="mt-1 text-sm text-slate-500">
            Organize work and track task progress across your team.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <GripVertical size={16} />
          Drag tasks to update their status
        </div>
      </div>

      {/* Kanban Columns */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        {columns.map((column) => {
          const ColumnIcon = column.icon;

          const columnTasks = filteredTasks.filter(
            (task) => task.status === column.status,
          );

          return (
            <div
              key={column.status}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => handleDrop(event, column.status)}
              className={`min-w-0 overflow-hidden rounded-2xl border border-l-4 border-[var(--color-border)] bg-[var(--color-surface-secondary)] shadow-sm ${column.lane}`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${column.bg} ${column.color}`}
                  >
                    <ColumnIcon size={18} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                      {column.title}
                    </h3>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {columnTasks.length} tasks
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${column.bg} ${column.color} ${column.border}`}
                >
                  {columnTasks.length}
                </span>
              </div>

              {/* Task Cards */}
              <div className="grid grid-cols-1 gap-3 p-3 sm:p-4">
                {columnTasks.length > 0 ? (
                  columnTasks.map((task) => {
                    const employees = getEmployees(task);
                    const isTeam =
                      task.assignmentType === "team" || employees.length > 1;

                    const progress = getProgress(task);

                    const checklist = task.checklist || [];
                    const dueDateInfo = getDueDateInfo(task.dueDate, task.status);
                    const completedChecklist = checklist.filter(
                      (item) => item.completed,
                    ).length;

                    const commentCount = (task.comments || []).length;

                    return (
                      <div
                        key={task.id}
                        draggable={canUpdateStatus}
                        onDragStart={canUpdateStatus ? (event) => handleDragStart(event, task.id) : undefined}
                        onClick={() => onViewDetails?.(task)}
                        className="group cursor-pointer rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-lg hover:shadow-black/[0.04] focus-within:ring-2 focus-within:ring-[var(--color-accent)]/30"
                      >
                        {/* Card Top */}
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                              priorityStyles[task.priority] ||
                              "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            {task.priority || "Normal"} Priority
                          </span>

                          <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                            {canEdit && <button
                              type="button"
                              title="Edit Task"
                              onClick={(event) => {
                                event.stopPropagation();
                                onEdit(task);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={14} />
                            </button>}

                            {canDelete && <button
                              type="button"
                              title="Delete Task"
                              onClick={(event) => {
                                event.stopPropagation();
                                onDelete(task.id);
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>}
                          </div>
                        </div>

                        {/* Task Title */}
                        <h4 className="mt-3 text-sm font-bold leading-5 text-[var(--color-text-primary)] transition group-hover:text-[var(--color-accent-dark)]">
                          {task.title}
                        </h4>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[var(--color-text-secondary)]">
                          {task.description || "No description provided."}
                        </p>

                        {/* Task ID and Assignment Type */}
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-[10px] font-semibold text-[var(--color-text-muted)]">
                            TASK-{task.id}
                          </span>

                          <span className="h-1 w-1 rounded-full bg-[var(--color-border-hover)]" />

                          <span className="flex items-center gap-1 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                            {isTeam ? (
                              <Users size={12} />
                            ) : (
                              <UserRound size={12} />
                            )}
                            {isTeam ? "Team" : "Individual"}
                          </span>
                        </div>

                        {/* Assigned team */}
                        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="flex -space-x-2">
                              {employees.slice(0, 3).map((employee, index) => (
                                <span
                                  key={employee.id || index}
                                  title={employee.name}
                                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[var(--color-surface-secondary)] text-[9px] font-bold ${avatarColors[index % avatarColors.length]}`}
                                >
                                  {getInitials(employee.name)}
                                </span>
                              ))}
                            </div>
                            <span className="truncate text-[11px] font-semibold text-[var(--color-text-secondary)]">
                              {employees[0]?.name || "Unassigned"}
                              {employees.length > 1 ? ` +${employees.length - 1}` : ""}
                            </span>
                          </div>
                          {isTeam && task.teamLeaderId && (
                            <span className="shrink-0 rounded-md bg-[var(--color-accent-light)] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[var(--color-accent-dark)]">
                              Lead set
                            </span>
                          )}
                        </div>

                        {/* Progress */}
                        <div className="mt-4">
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-[10px] font-semibold text-slate-500">
                              Progress
                            </span>
                            <span className="text-[10px] font-bold text-slate-700">
                              {progress}%
                            </span>
                          </div>

                          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-border)]">
                            <div
                              className={`h-full rounded-full transition-all ${
                                task.status === "Completed"
                                  ? "bg-green-500"
                                  : "bg-[var(--color-accent)]"
                              }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Checklist and Comments */}
                        <div className="mt-3 flex items-center gap-4">
                          {/* Checklist Progress */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <ListChecks size={14} className="text-slate-400" />

                            <span className="font-semibold">
                              {completedChecklist}/{checklist.length}
                            </span>

                            <span className="text-slate-400">Checklist</span>
                          </div>

                          {/* Comments */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <MessageSquare
                              size={14}
                              className="text-slate-400"
                            />

                            <span className="font-semibold">
                              {commentCount}
                            </span>

                            <span className="text-slate-400">Comments</span>
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div
                          className={`mt-4 flex w-full items-center justify-between gap-1.5 border-t border-[var(--color-border)] pt-3 text-[10px] font-semibold ${dueDateInfo.color}`}
                        >
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={13} />Due date
                          </span>
                          <span className={`rounded-lg px-2.5 py-1 ${dueDateInfo.bg}`}>
                            {dueDateInfo.label}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="col-span-full flex min-h-[112px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-hover)] bg-[var(--color-surface)] px-4 text-center">
                    <ClipboardList size={25} className="text-slate-300" />
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      No tasks here
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Tasks will appear in this section.
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskBoard;
