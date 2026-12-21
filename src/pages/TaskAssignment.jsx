import { useState } from "react";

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
import TaskDetails from "../components/tasks/TaskDetails";

const TaskAssignment = () => {
  const [tasks, setTasks] = useState(initialTasks);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [viewMode, setViewMode] = useState("board");

  const selectedTask = tasks.find(
    (task) => task.id === selectedTaskId
  );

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

    if (selectedTaskId === id) {
      setSelectedTaskId(null);
    }
  };

  // Change task status
  const handleStatusChange = (id, status) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, status } : task
      )
    );
  };

  // Open task details
  const handleViewDetails = (task) => {
    setSelectedTaskId(task.id);
  };

  // Back to task directory
  const handleBackToTasks = () => {
    setSelectedTaskId(null);
  };

  // Edit task from details page
  const handleEditFromDetails = (task) => {
    setEditingTask(task);
    setSelectedTaskId(null);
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

  return (
    <div className="space-y-7">

      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-blue-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-40 w-40 rounded-full bg-indigo-100/60 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Task Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Plan work, coordinate employee assignments and track
              every task from creation to completion.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              onClick={handleResetTasks}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <RotateCcw size={16} />
              Reset Demo
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg active:translate-y-0"
            >
              <Plus size={18} />
              Create Task
            </button>

          </div>
        </div>
      </div>

      {/* Task Details / Workspace */}
      {selectedTask ? (
        <TaskDetails
          task={selectedTask}
          onBack={handleBackToTasks}
          onEdit={handleEditFromDetails}
        />
      ) : (
        <>

          {/* Task Overview */}
          <section className="space-y-4">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Workspace Overview
                </h2>
                <p className="text-xs text-slate-500">
                  Monitor workload and overall task progress.
                </p>
              </div>
            </div>

            <TaskStats tasks={tasks} />

          </section>

          {/* Task Workspace */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Workspace Toolbar */}
            <div className="border-b border-slate-100 p-4 sm:p-5">

              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">

                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Task Workspace
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Organize, assign and monitor your team's work.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                  {/* Search */}
                  <div className="relative">
                    <Search
                      size={16}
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
                        type="button"
                        onClick={() => setSearch("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>

                  {/* Status Filter */}
                  <div className="relative">
                    <Filter
                      size={15}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-600 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-40"
                    >
                      <option value="All">All Status</option>
                      <option value="Pending">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  {/* View Toggle */}
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">

                    <button
                      type="button"
                      onClick={() => setViewMode("board")}
                      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        viewMode === "board"
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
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
                          ? "bg-white text-blue-600 shadow-sm"
                          : "text-slate-500 hover:text-slate-700"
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
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">

                  <p className="text-xs text-slate-500">
                    Active filters:
                    {search && (
                      <span className="ml-2 rounded-md bg-blue-50 px-2 py-1 font-semibold text-blue-600">
                        Search: {search}
                      </span>
                    )}
                    {statusFilter !== "All" && (
                      <span className="ml-2 rounded-md bg-indigo-50 px-2 py-1 font-semibold text-indigo-600">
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
                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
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
                  onViewDetails={handleViewDetails}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                />
              ) : (
                <TaskTable
                  tasks={tasks}
                  search={search}
                  setSearch={setSearch}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  onViewDetails={handleViewDetails}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                />
              )}

            </div>
          </section>

        </>
      )}

      {/* Add Task Modal */}
      {showAddModal && (
        <TaskForm
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddTask}
        />
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onUpdate={handleUpdateTask}
        />
      )}

    </div>
  );
};

export default TaskAssignment;