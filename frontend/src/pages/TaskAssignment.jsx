import { useState } from "react";
import { createPortal } from "react-dom";

import {
  Plus,
  ClipboardList,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Filter,
  X,
} from "lucide-react";

import { initialTasks } from "../data/taskData";

import TaskStats from "../components/tasks/TaskStats";
import TaskForm from "../components/tasks/TaskForm";
import TaskTable from "../components/tasks/TaskTable";
import TaskBoard from "../components/tasks/TaskBoard";
import TaskEditModal from "../components/tasks/TaskEditModal";
import TaskViewModal from "../components/tasks/TaskViewModal";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

const TaskAssignment = () => {
  const { role, tasks, setTasks } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.TASKS_CREATE);
  const canEdit = hasPermission(role, PERMISSIONS.TASKS_EDIT);
  const canDelete = hasPermission(role, PERMISSIONS.TASKS_DELETE);
  const canUpdateStatus = hasPermission(role, PERMISSIONS.TASKS_STATUS_UPDATE);
  const canReset = role === ROLES.SUPER_ADMIN;
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] = useState("board");

  const selectedTask = tasks.find((task) => task.id === selectedTaskId);

  // Add new task
  const handleAddTask = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
    setShowAddModal(false);
  };

  // Update existing task
  const handleUpdateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );

    setEditingTask(null);
  };

  // Delete task
  const handleDeleteTask = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    setTasks((prev) => prev.filter((task) => task.id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);
  };

  // Change task status
  const handleStatusChange = (id, status) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status } : task
      )
    );
  };

  const handleChecklistChange = (id, checklist, activityMessage) => {
    setTasks((previous) => previous.map((task) =>
      task.id === id
        ? {
            ...task,
            checklist,
            activity: [
              ...(task.activity || []),
              { id: Date.now(), message: activityMessage, date: new Date().toISOString().slice(0, 10) },
            ],
          }
        : task,
    ));
  };

  const handleEditFromDetails = (task) => {
    setSelectedTaskId(null);
    setEditingTask(task);
  };

  // Reset demo tasks
  const handleResetTasks = () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset all tasks to demo data?"
    );

    if (!confirmReset) return;

    setTasks(initialTasks);
    setSearch("");
    setStatusFilter("All");
    setViewMode("board");
    setShowAddModal(false);
    setEditingTask(null);
    setSelectedTaskId(null);
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15";

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-8">

        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-[var(--color-accent-soft)]/60 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-dark)]" />

              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-accent-dark)]">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Task Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Plan work, coordinate employee assignments and track
              every task from creation to completion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            {canReset && <button
              onClick={handleResetTasks}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] shadow-sm transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
            >
              <RotateCcw size={16} />
              Reset Demo
            </button>}

            {canCreate && <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg active:translate-y-0"
            >
              <Plus size={18} />
              Create Task
            </button>}

          </div>
        </div>
      </div>

      {/* Task Workspace */}
      <>

          {/* Task Overview */}
          <section className="space-y-4">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                  Workspace Overview
                </h2>

                <p className="text-xs text-[var(--color-text-secondary)]">
                  Monitor workload and overall task progress.
                </p>
              </div>
            </div>

            <TaskStats tasks={tasks} />

          </section>

          {/* Task Workspace */}
          <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

            {/* Workspace Toolbar */}
            <div className="border-b border-[var(--color-border)] p-4 sm:p-5">

              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                <div>
                  <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
                    Task Workspace
                  </h2>

                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    Organize, assign and monitor your team's work.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                  {/* Search */}
                  <div className="relative">
                    <Search
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                    />

                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search tasks or employees..."
                      className={`${inputClass} pl-10 pr-9 sm:w-64`}
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition hover:text-[var(--color-danger)]"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <div className="relative">
                    <Filter
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                    />

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`${inputClass} appearance-none pl-10 pr-8 font-medium sm:w-40`}
                    >
                      <option value="All">All Status</option>
                      <option value="Pending">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  {/* View Toggle */}
                  <div className="flex items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-1">

                    <button
                      type="button"
                      onClick={() => setViewMode("board")}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        viewMode === "board"
                          ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm"
                          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      <LayoutGrid size={15} />
                      Board
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        viewMode === "list"
                          ? "bg-[var(--color-primary)] text-[var(--color-accent)] shadow-sm"
                          : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-primary)]"
                      }`}
                    >
                      <List size={15} />
                      List
                    </button>

                  </div>

                </div>
              </div>

              {/* Active Filter Summary */}
              {(search || statusFilter !== "All") && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">

                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Active filters:

                    {search && (
                      <span className="ml-2 rounded-md bg-[var(--color-accent-light)] px-2 py-1 font-semibold text-[var(--color-accent-dark)]">
                        Search: {search}
                      </span>
                    )}

                    {statusFilter !== "All" && (
                      <span className="ml-2 rounded-md bg-[var(--color-info-bg)] px-2 py-1 font-semibold text-[var(--color-info)]">
                        {statusFilter}
                      </span>
                    )}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-[var(--color-accent-dark)] transition hover:text-[var(--color-primary)]"
                  >
                    <X size={13} />
                    Clear filters
                  </button>

                </div>
              )}

            </div>

            {/* Board / List Content */}
            <div className="p-4 sm:p-5">

              {viewMode === "board" ? (
                <TaskBoard
                  tasks={tasks}
                  search={search}
                  statusFilter={statusFilter}
                  onViewDetails={(task) => setSelectedTaskId(task.id)}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  canUpdateStatus={canUpdateStatus}
                />
              ) : (
                <TaskTable
                  tasks={tasks}
                  search={search}
                  setSearch={setSearch}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  onViewDetails={(task) => setSelectedTaskId(task.id)}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  canEdit={canEdit}
                  canDelete={canDelete}
                  canUpdateStatus={canUpdateStatus}
                />
              )}

            </div>
          </section>

      </>

      {selectedTask && (
        createPortal(<TaskViewModal
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onEdit={handleEditFromDetails}
          canManageChecklist={canEdit}
          onChecklistChange={handleChecklistChange}
        />, document.body)
      )}

      {/* Add Task Modal */}
      {canCreate && showAddModal && (
        createPortal(<TaskForm
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddTask}
        />, document.body)
      )}

      {/* Edit Task Modal */}
      {canEdit && editingTask && (
        createPortal(<TaskEditModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onUpdate={handleUpdateTask}
        />, document.body)
      )}

    </div>
  );
};

export default TaskAssignment;
