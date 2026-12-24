import { useState } from "react";
import {
  X,
  ClipboardList,
  UserRound,
  Users,
  CalendarDays,
  Flag,
  CheckCircle2,
  Crown,
  AlignLeft,
  CalendarCheck,
  ShieldCheck,
} from "lucide-react";

import { employeesForTasks } from "../../data/taskData";

const TaskForm = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignmentType: "individual",
    assignedEmployeeIds: [],
    teamLeaderId: "",
    priority: "Medium",
    dueDate: "",
  });

  const [error, setError] = useState("");

  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const selectedEmployees = employeesForTasks.filter((employee) =>
    formData.assignedEmployeeIds.includes(employee.id)
  );

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 pl-11 text-sm font-medium text-[var(--color-text-primary)] outline-none transition-all placeholder:font-normal placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15";

  const labelClass =
    "block text-sm font-semibold text-[var(--color-text-secondary)]";

  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-light)]";

  const SectionHeading = ({ icon: Icon, title, description }) => (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
        <Icon size={19} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
          {title}
        </h3>

        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {description}
        </p>
      </div>
    </div>
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleAssignmentTypeChange = (type) => {
    setFormData((prev) => ({
      ...prev,
      assignmentType: type,
      assignedEmployeeIds: [],
      teamLeaderId: "",
    }));

    setError("");
  };

  const handleIndividualSelect = (employeeId) => {
    setFormData((prev) => ({
      ...prev,
      assignedEmployeeIds: employeeId ? [employeeId] : [],
      teamLeaderId: employeeId,
    }));

    setError("");
  };

  const handleTeamMemberChange = (employeeId) => {
    setFormData((prev) => {
      const isSelected = prev.assignedEmployeeIds.includes(employeeId);

      const updatedIds = isSelected
        ? prev.assignedEmployeeIds.filter((id) => id !== employeeId)
        : [...prev.assignedEmployeeIds, employeeId];

      return {
        ...prev,
        assignedEmployeeIds: updatedIds,
        teamLeaderId: updatedIds.includes(prev.teamLeaderId)
          ? prev.teamLeaderId
          : "",
      };
    });

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.assignedEmployeeIds.length) {
      setError("Please select at least one employee.");
      return;
    }

    if (
      formData.assignmentType === "team" &&
      !formData.teamLeaderId
    ) {
      setError("Please select a team leader.");
      return;
    }

    const assignedEmployees = selectedEmployees;
    const primaryEmployee = assignedEmployees[0];

    const newTask = {
      id: Date.now(),
      title: formData.title.trim(),
      description: formData.description.trim(),

      assignmentType: formData.assignmentType,

      employeeId: primaryEmployee.id,
      employeeName: primaryEmployee.name,
      department: primaryEmployee.department,

      assignedEmployees,

      teamLeaderId:
        formData.assignmentType === "individual"
          ? primaryEmployee.id
          : formData.teamLeaderId,

      priority: formData.priority,
      status: "Pending",
      dueDate: formData.dueDate,
      assignedDate: minDate,

      progress: 0,
      comments: [],

      activity: [
        {
          id: Date.now(),
          action: "Task created",
          date: new Date().toISOString(),
        },
      ],
    };

    onSubmit(newTask);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-[var(--color-primary)] px-6 py-6 sm:px-8">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.04]" />

          <div className="absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)]">
                <ClipboardList size={23} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Task Management
                </p>

                <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  Assign New Task
                </h2>

                <p className="mt-1 text-xs text-white/70">
                  Create a task and assign responsibilities.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:rotate-90 hover:bg-white/20"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-7 sm:px-8">

            {/* Task Information */}
            <section>
              <SectionHeading
                icon={ClipboardList}
                title="Task Information"
                description="Enter the task title and detailed instructions"
              />

              <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">

                <label className={labelClass}>
                  Task Title
                  <span className="ml-1 text-[var(--color-danger)]">*</span>

                  <div className="relative mt-2">
                    <ClipboardList size={17} className={iconClass} />

                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      placeholder="Enter task title"
                      className={inputClass}
                    />
                  </div>
                </label>

                <label className={labelClass}>
                  Description
                  <span className="ml-1 text-[var(--color-danger)]">*</span>

                  <div className="relative mt-2">
                    <AlignLeft
                      size={17}
                      className="pointer-events-none absolute left-4 top-4 text-[var(--color-text-light)]"
                    />

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      rows={3}
                      placeholder="Describe the task and instructions..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </label>
              </div>
            </section>

            <div className="border-t border-[var(--color-border)]" />

            {/* Task Assignment */}
            <section>
              <SectionHeading
                icon={Users}
                title="Task Assignment"
                description="Choose individual or team assignment"
              />

              <div className="space-y-5">

                {/* Assignment Type */}
                <div>
                  <p className={labelClass}>
                    Assignment Type
                    <span className="ml-1 text-[var(--color-danger)]">*</span>
                  </p>

                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAssignmentTypeChange("individual")
                      }
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                        formData.assignmentType === "individual"
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-light)] ring-2 ring-[var(--color-accent)]/15"
                          : "border-[var(--color-border)] bg-[var(--color-surface-secondary)] hover:border-[var(--color-border-hover)]"
                      }`}
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        formData.assignmentType === "individual"
                          ? "bg-[var(--color-accent)] text-[var(--color-primary)]"
                          : "bg-[var(--color-surface)] text-[var(--color-text-muted)]"
                      }`}>
                        <UserRound size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[var(--color-text-primary)]">
                          Individual
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          Assign to one employee
                        </p>
                      </div>

                      {formData.assignmentType === "individual" && (
                        <CheckCircle2
                          size={18}
                          className="ml-auto text-[var(--color-accent-dark)]"
                        />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAssignmentTypeChange("team")}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                        formData.assignmentType === "team"
                          ? "border-[var(--color-accent)] bg-[var(--color-accent-light)] ring-2 ring-[var(--color-accent)]/15"
                          : "border-[var(--color-border)] bg-[var(--color-surface-secondary)] hover:border-[var(--color-border-hover)]"
                      }`}
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        formData.assignmentType === "team"
                          ? "bg-[var(--color-accent)] text-[var(--color-primary)]"
                          : "bg-[var(--color-surface)] text-[var(--color-text-muted)]"
                      }`}>
                        <Users size={19} />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[var(--color-text-primary)]">
                          Team
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
                          Assign to multiple employees
                        </p>
                      </div>

                      {formData.assignmentType === "team" && (
                        <CheckCircle2
                          size={18}
                          className="ml-auto text-[var(--color-accent-dark)]"
                        />
                      )}
                    </button>
                  </div>
                </div>

                {/* Individual Selection */}
                {formData.assignmentType === "individual" && (
                  <label className={labelClass}>
                    Select Employee
                    <span className="ml-1 text-[var(--color-danger)]">*</span>

                    <div className="relative mt-2">
                      <UserRound size={17} className={iconClass} />

                      <select
                        value={formData.assignedEmployeeIds[0] || ""}
                        onChange={(e) =>
                          handleIndividualSelect(e.target.value)
                        }
                        required
                        className={`${inputClass} appearance-none`}
                      >
                        <option value="">Select Employee</option>

                        {employeesForTasks.map((employee) => (
                          <option key={employee.id} value={employee.id}>
                            {employee.name} - {employee.department}
                          </option>
                        ))}
                      </select>
                    </div>
                  </label>
                )}

                {/* Team Selection */}
                {formData.assignmentType === "team" && (
                  <div className="space-y-5">

                    <div>
                      <p className={labelClass}>
                        Select Team Members
                        <span className="ml-1 text-[var(--color-danger)]">*</span>
                      </p>

                      <div className="mt-2 max-h-64 space-y-2 overflow-y-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3">
                        {employeesForTasks.map((employee) => {
                          const checked =
                            formData.assignedEmployeeIds.includes(
                              employee.id
                            );

                          return (
                            <label
                              key={employee.id}
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                                checked
                                  ? "border-[var(--color-accent)] bg-[var(--color-accent-light)]"
                                  : "border-transparent bg-[var(--color-surface)] hover:border-[var(--color-border-hover)]"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  handleTeamMemberChange(employee.id)
                                }
                                className="h-4 w-4 accent-[var(--color-accent-dark)]"
                              />

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-xs font-bold text-[var(--color-accent-dark)]">
                                {employee.name
                                  .split(" ")
                                  .map((part) => part[0])
                                  .slice(0, 2)
                                  .join("")}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                                  {employee.name}
                                </p>

                                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                  {employee.id} • {employee.department}
                                </p>
                              </div>

                              {checked && (
                                <CheckCircle2
                                  size={18}
                                  className="text-[var(--color-accent-dark)]"
                                />
                              )}
                            </label>
                          );
                        })}
                      </div>

                      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        {selectedEmployees.length} team member(s) selected
                      </p>
                    </div>

                    {/* Team Leader */}
                    <label className={labelClass}>
                      <span className="flex items-center gap-2">
                        <Crown
                          size={16}
                          className="text-[var(--color-warning)]"
                        />
                        Select Team Leader
                        <span className="text-[var(--color-danger)]">*</span>
                      </span>

                      <div className="relative mt-2">
                        <Crown size={17} className={iconClass} />

                        <select
                          name="teamLeaderId"
                          value={formData.teamLeaderId}
                          onChange={handleChange}
                          required
                          disabled={selectedEmployees.length === 0}
                          className={`${inputClass} appearance-none disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          <option value="">Select Team Leader</option>

                          {selectedEmployees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                              {employee.name} - {employee.department}
                            </option>
                          ))}
                        </select>
                      </div>

                      <p className="mt-1.5 text-xs font-normal text-[var(--color-text-muted)]">
                        The team leader must be one of the selected members.
                      </p>
                    </label>
                  </div>
                )}

                {/* Selected Employees Preview */}
                {selectedEmployees.length > 0 && (
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-accent-dark)]">
                          Assigned{" "}
                          {formData.assignmentType === "team"
                            ? "Team"
                            : "Employee"}
                        </p>

                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          Selected task assignees
                        </p>
                      </div>

                      <span className="rounded-full bg-[var(--color-accent-light)] px-3 py-1.5 text-xs font-bold text-[var(--color-accent-dark)]">
                        {selectedEmployees.length} Selected
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedEmployees.map((employee) => (
                        <span
                          key={employee.id}
                          className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]"
                        >
                          <UserRound
                            size={14}
                            className="text-[var(--color-accent-dark)]"
                          />

                          {employee.name}

                          {employee.id === formData.teamLeaderId && (
                            <Crown
                              size={13}
                              className="text-[var(--color-warning)]"
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <div className="border-t border-[var(--color-border)]" />

            {/* Schedule & Priority */}
            <section>
              <SectionHeading
                icon={CalendarCheck}
                title="Schedule & Priority"
                description="Set task priority and expected completion date"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <label className={labelClass}>
                  Priority

                  <div className="relative mt-2">
                    <Flag size={17} className={iconClass} />

                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </label>

                <label className={labelClass}>
                  Due Date
                  <span className="ml-1 text-[var(--color-danger)]">*</span>

                  <div className="relative mt-2">
                    <CalendarDays size={17} className={iconClass} />

                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleChange}
                      min={minDate}
                      required
                      className={inputClass}
                    />
                  </div>
                </label>
              </div>
            </section>

            {/* Validation Error */}
            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-[var(--color-danger)]/25 bg-[var(--color-danger-bg)] p-4">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-[var(--color-danger)]"
                />

                <p className="text-xs font-semibold leading-5 text-[var(--color-danger)]">
                  {error}
                </p>
              </div>
            )}

            {/* Important Notice */}
            <div className="flex items-start gap-3 rounded-xl border border-[var(--color-warning)]/25 bg-[var(--color-warning-bg)] p-4">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-[var(--color-warning)]"
              />

              <div>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">
                  Task Assignment Notice
                </p>

                <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">
                  Make sure the selected employees and team leader are
                  correct before assigning the task.
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-[var(--color-text-muted)]">
              <span className="text-[var(--color-danger)]">*</span> Required
              fields
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg active:translate-y-0"
              >
                <ClipboardList size={16} />
                Assign Task
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
