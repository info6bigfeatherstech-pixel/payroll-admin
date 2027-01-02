import { useState } from "react";
import {
  ArrowLeft,
  Pencil,
  CalendarDays,
  Flag,
  Clock3,
  CheckCircle2,
  AlertCircle,
  UserRound,
  Users,
  Crown,
  MessageSquare,
  Activity,
  Target,
  Send,
  MoreHorizontal,
  Paperclip,
  CircleDot,
  ListChecks,
  ChevronRight,
  BriefcaseBusiness,
  Hash,
  CalendarCheck,
  TrendingUp,
} from "lucide-react";

const TaskDetails = ({
  task,
  onBack,
  onEdit,
  onUpdateProgress,
  onAddComment,
}) => {
  const [previous, setPrevious] = useState(task);
  const initialProgress = task?.status === "Completed" ? 100 : Number(task?.progress || 0);
  const [newProgress, setNewProgress] = useState(initialProgress);
  const [commentText, setCommentText] = useState("");
  const [activeTab, setActiveTab] = useState("Activity");

  if (previous !== task) {
    setPrevious(task);
    setNewProgress(initialProgress);
    setCommentText("");
  }

  if (!task) return null;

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
    task.assignmentType === "team" || assignedEmployees.length > 1;

  const progress =
    task.status === "Completed"
      ? 100
      : Math.min(100, Math.max(0, Number(task.progress || 0)));

  const statusStyles = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
    Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };

  const priorityStyles = {
    High: "bg-red-50 text-red-700",
    Medium: "bg-orange-50 text-orange-700",
    Low: "bg-emerald-50 text-emerald-700",
  };

  const StatusIcon =
    task.status === "Completed"
      ? CheckCircle2
      : task.status === "In Progress"
      ? Clock3
      : AlertCircle;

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

  const getInitials = (name) =>
    String(name || "Employee")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const handleCommentSubmit = (e) => {
    e.preventDefault();

    if (!commentText.trim()) return;

    onAddComment?.(task.id, commentText.trim());
    setCommentText("");
  };

  const handleProgressUpdate = () => {
    onUpdateProgress?.(task.id, newProgress);
  };

  const activityItems = task.activity || [];
  const comments = task.comments || [];

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onBack();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Task details"
        className="my-auto flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="min-w-0 space-y-5">

      {/* Breadcrumb and navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={onBack}
            className="flex items-center gap-2 font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Tasks
          </button>

          <ChevronRight size={15} className="text-slate-300" />

          <span className="font-semibold text-slate-800">
            Task Details
          </span>
        </div>

        <span className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-500">
          <Hash size={14} />
          TASK-{task.id}
        </span>
      </div>

      {/* Main Task Header */}
      <section className="overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">

        <div className="relative overflow-hidden bg-[var(--color-primary)] px-5 py-6 text-white sm:px-7">
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-20 right-40 h-40 w-40 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-4">

            <div className="flex flex-wrap items-center gap-2">

              <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/85">
                <CircleDot size={13} className="text-[var(--color-accent)]" />
                TASK-{task.id}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                  statusStyles[task.status] || statusStyles.Pending
                }`}
              >
                <StatusIcon size={13} />
                {task.status}
              </span>

              <span
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  priorityStyles[task.priority] || priorityStyles.Medium
                }`}
              >
                {task.priority || "Medium"} Priority
              </span>
            </div>

            <div className="flex items-center gap-2">

              <button
                onClick={() => onEdit(task)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--color-primary)] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <Pencil size={15} />
                Edit Task
              </button>

              <button
                type="button"
                title="More options"
                className="rounded-xl border border-white/10 bg-white/10 p-2.5 text-white/75 transition hover:bg-white/20 hover:text-white"
              >
                <MoreHorizontal size={19} />
              </button>

            </div>
          </div>

          <div className="relative mt-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              Task Workspace
            </p>

            <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {task.title}
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70">
              {task.description || "No description provided for this task."}
            </p>
          </div>

        </div>

        {/* Header metadata */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[var(--color-border)] bg-[var(--color-surface-secondary)] sm:grid-cols-4 sm:divide-y-0">

          <div className="p-4 sm:px-6">
            <p className="text-xs font-medium text-slate-400">
              Due Date
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-700">
              <CalendarDays size={16} className="text-blue-500" />
              {formatDate(task.dueDate)}
            </div>
          </div>

          <div className="p-4 sm:px-6">
            <p className="text-xs font-medium text-slate-400">
              Assignees
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-700">
              <Users size={16} className="text-indigo-500" />
              {assignedEmployees.length}{" "}
              {assignedEmployees.length === 1 ? "Member" : "Members"}
            </div>
          </div>

          <div className="p-4 sm:px-6">
            <p className="text-xs font-medium text-slate-400">
              Assignment Type
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-700">
              {isTeam ? (
                <Users size={16} className="text-purple-500" />
              ) : (
                <UserRound size={16} className="text-purple-500" />
              )}
              {isTeam ? "Team Task" : "Individual"}
            </div>
          </div>

          <div className="p-4 sm:px-6">
            <p className="text-xs font-medium text-slate-400">
              Created On
            </p>
            <div className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-700">
              <CalendarCheck size={16} className="text-emerald-500" />
              {formatDate(task.assignedDate)}
            </div>
          </div>

        </div>
      </section>

      {/* Workspace Layout */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">

        {/* Main Content */}
        <div className="min-w-0 space-y-5 xl:col-span-2">

          {/* Progress Overview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <TrendingUp size={21} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    Progress Overview
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Monitor the completion of this task
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-bold text-slate-900">
                  {progress}%
                </p>
                <p className="text-xs text-slate-400">
                  Completed
                </p>
              </div>

            </div>

            <div className="mt-7">
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="mt-3 flex justify-between text-xs font-medium text-slate-400">
                <span>0% · Not started</span>
                <span>50% · In progress</span>
                <span>100% · Completed</span>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/70 p-4">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-700">
                    Update task progress
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Adjust the completion percentage
                  </p>
                </div>

                <span className="rounded-lg border border-blue-100 bg-white px-3 py-1.5 text-sm font-bold text-blue-700">
                  {newProgress}%
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={newProgress}
                onChange={(e) =>
                  setNewProgress(Number(e.target.value))
                }
                className="mt-5 w-full cursor-pointer accent-blue-600"
              />

              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleProgressUpdate}
                  disabled={newProgress === progress}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Save Progress
                </button>
              </div>

            </div>
          </section>

          {/* Task Description */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ListChecks size={19} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-800">
                    Task Description
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Scope, requirements and instructions
                  </p>
                </div>
              </div>

              <button
                onClick={() => onEdit(task)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                title="Edit description"
              >
                <Pencil size={16} />
              </button>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 sm:p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {task.description || "No description provided."}
              </p>
            </div>

          </section>

          {/* Activity and Comments */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">

              <div>
                <h2 className="font-bold text-slate-800">
                  Collaboration
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Follow conversations and task updates
                </p>
              </div>

              <div className="flex rounded-xl bg-slate-100 p-1">
                {["Activity", "Comments"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
                      activeTab === tab
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab === "Activity" ? (
                      <Activity size={14} />
                    ) : (
                      <MessageSquare size={14} />
                    )}
                    {tab}
                    {tab === "Comments" && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px]">
                        {comments.length}
                      </span>
                    )}
                  </button>
                ))}
              </div>

            </div>

            {activeTab === "Activity" ? (
              <div className="p-5 sm:p-6">

                {activityItems.length > 0 ? (
                  <div className="relative space-y-0">
                    {activityItems.map((item, index) => (
                      <div
                        key={index}
                        className="relative flex gap-4 pb-6 last:pb-0"
                      >
                        {index !== activityItems.length - 1 && (
                          <div className="absolute bottom-0 left-[17px] top-9 w-px bg-slate-200" />
                        )}

                        <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-600">
                          <Activity size={15} />
                        </div>

                        <div className="min-w-0 flex-1 pt-1">
                          <p className="text-sm font-semibold leading-6 text-slate-700">
                            {item.message || item.action || "Task updated"}
                          </p>

                          {item.date && (
                            <p className="mt-1 text-xs text-slate-400">
                              {item.date}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                      <Activity size={20} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-600">
                      No activity yet
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Task updates will appear here.
                    </p>
                  </div>
                )}

              </div>
            ) : (
              <div className="p-5 sm:p-6">

                <form onSubmit={handleCommentSubmit}>
                  <div className="overflow-hidden rounded-xl border border-slate-200 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">

                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      rows={3}
                      placeholder="Share an update, ask a question or leave an instruction..."
                      className="w-full resize-none bg-white p-4 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                    />

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-3">
                      <span className="flex items-center gap-2 text-xs text-slate-400">
                        <Paperclip size={14} />
                        Attachments coming later
                      </span>

                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        <Send size={14} />
                        Post Comment
                      </button>
                    </div>
                  </div>
                </form>

                <div className="mt-6 space-y-4">

                  {comments.length > 0 ? (
                    comments.map((comment, index) => (
                      <div
                        key={index}
                        className="flex gap-3 rounded-xl border border-slate-100 p-4"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {getInitials(comment.author)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-700">
                              {comment.author || "User"}
                            </p>

                            <span className="text-xs text-slate-400">
                              {comment.date || ""}
                            </span>
                          </div>

                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {comment.text || comment.message}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center">
                      <MessageSquare
                        size={22}
                        className="mx-auto text-slate-300"
                      />
                      <p className="mt-3 text-sm font-semibold text-slate-600">
                        No comments yet
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Start a conversation about this task.
                      </p>
                    </div>
                  )}

                </div>
              </div>
            )}

          </section>

        </div>

        {/* Right Sidebar */}
        <aside className="min-w-0 space-y-5">

          {/* Assignees */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  {isTeam ? "Assigned Team" : "Assignee"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  People responsible for delivery
                </p>
              </div>

              <button
                onClick={() => onEdit(task)}
                title="Edit assignees"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
              >
                <Pencil size={15} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {assignedEmployees.map((employee, index) => {
                const isLeader =
                  isTeam && employee.id === task.teamLeaderId;

                return (
                  <div
                    key={employee.id || index}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-100 hover:bg-blue-50/30"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 text-xs font-bold text-blue-700">
                      {getInitials(employee.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-700">
                        {employee.name || "Employee"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {employee.department || "Department not specified"}
                      </p>
                    </div>

                    {isLeader && (
                      <span
                        title="Team Leader"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"
                      >
                        <Crown size={15} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {isTeam && (
              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                <Users size={14} />
                {assignedEmployees.length} team members assigned
              </div>
            )}

          </section>

          {/* Properties */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="mb-5 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <BriefcaseBusiness size={17} />
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  Task Properties
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Important task information
                </p>
              </div>
            </div>

            <div className="space-y-5">

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-slate-400">
                  <Hash size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Task Reference</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    TASK-{task.id}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-slate-400">
                  <Flag size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Priority</p>
                  <span
                    className={`mt-1.5 inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${
                      priorityStyles[task.priority] || priorityStyles.Medium
                    }`}
                  >
                    {task.priority || "Medium"}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-slate-400">
                  <CalendarCheck size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Created Date</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(task.assignedDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-slate-400">
                  <CalendarDays size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Due Date</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(task.dueDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-slate-400">
                  <StatusIcon size={16} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Current Status</p>
                  <span
                    className={`mt-1.5 inline-flex rounded-md border px-2.5 py-1 text-xs font-bold ${
                      statusStyles[task.status] || statusStyles.Pending
                    }`}
                  >
                    {task.status}
                  </span>
                </div>
              </div>

            </div>
          </section>

          {/* Quick Summary */}
          <section className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5">

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <Target size={17} />
              </div>

              <h2 className="text-sm font-bold text-slate-800">
                Completion Summary
              </h2>
            </div>

            <p className="mt-4 text-3xl font-bold text-blue-700">
              {progress}%
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              {progress === 100
                ? "This task has been completed successfully."
                : progress === 0
                ? "This task has not started yet."
                : "Keep progressing towards completing this task."}
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

          </section>

        </aside>
      </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
