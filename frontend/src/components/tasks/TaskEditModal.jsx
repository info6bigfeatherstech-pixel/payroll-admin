import { FormActions, FormHeader } from "../DirectoryDialog";
import { useState } from "react";
import {
  ClipboardList,
  UserRound,
  Users,
  CalendarDays,
  Flag,
  AlignLeft,
  Crown,
} from "lucide-react";


const TaskEditModal = ({ employeesForTasks = [], task, onClose, onUpdate }) => {
  const [formData, setFormData] = useState(() => {
    const assignedEmployees =
      task.assignedEmployees?.length > 0
        ? task.assignedEmployees
        : employeesForTasks.filter(
            (employee) => employee.id === task.employeeId
          );

    return {
      title: task.title || "",
      description: task.description || "",
      assignmentType: task.assignmentType || "individual",
      assignedEmployeeIds: assignedEmployees.map(
        (employee) => employee.id
      ),
      teamLeaderId:
        task.teamLeaderId || task.employeeId || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      dueDate: task.dueDate || "",
    };
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAssignmentType = (type) => {
    setFormData((prev) => {
      const firstEmployee = prev.assignedEmployeeIds[0] || "";

      return {
        ...prev,
        assignmentType: type,
        assignedEmployeeIds:
          type === "individual"
            ? firstEmployee
              ? [firstEmployee]
              : []
            : prev.assignedEmployeeIds,
        teamLeaderId: firstEmployee,
      };
    });
  };

  const handleEmployeeSelection = (employeeId) => {
    setFormData((prev) => {
      const alreadySelected =
        prev.assignedEmployeeIds.includes(employeeId);

      const updatedIds = alreadySelected
        ? prev.assignedEmployeeIds.filter(
            (id) => id !== employeeId
          )
        : [...prev.assignedEmployeeIds, employeeId];

      return {
        ...prev,
        assignedEmployeeIds: updatedIds,
        teamLeaderId: updatedIds.includes(prev.teamLeaderId)
          ? prev.teamLeaderId
          : updatedIds[0] || "",
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const selectedEmployees = employeesForTasks.filter(
      (employee) =>
        formData.assignedEmployeeIds.includes(employee.id)
    );

    if (selectedEmployees.length === 0) return;

    if (
      formData.assignmentType === "team" &&
      !formData.teamLeaderId
    ) {
      return;
    }

    const primaryEmployee = selectedEmployees.find(
      (employee) => employee.id === formData.teamLeaderId
    ) || selectedEmployees[0];

    onUpdate({
      ...task,
      ...formData,
      employeeId: primaryEmployee.id,
      employeeName: primaryEmployee.name,
      department: primaryEmployee.department,
      assignedEmployees: selectedEmployees,
      teamLeaderId:
        formData.assignmentType === "team"
          ? formData.teamLeaderId
          : primaryEmployee.id,
    });

    onClose();
  };

  if (!task) return null;

  const selectedEmployees = employeesForTasks.filter(
    (employee) =>
      formData.assignedEmployeeIds.includes(employee.id)
  );

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

        <FormHeader icon={ClipboardList} section="Task Management" title="Edit Task" onClose={onClose} />
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
          {/* Task Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AlignLeft size={18} className="text-[var(--color-accent-dark)]" />
              <h3 className="font-bold text-[var(--color-text-primary)]">
                Task Information
              </h3>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
                Task Title *
              </label>
                        <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter task title"
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                placeholder="Describe the task..."
                className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
              />
            </div>
          </div>

          {/* Assignment */}
          <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-[var(--color-accent-dark)]" />
              <h3 className="font-bold text-[var(--color-text-primary)]">
                Task Assignment
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleAssignmentType("individual")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  formData.assignmentType === "individual"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-accent)] shadow-md shadow-black/10"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)]"
                }`}
              >
                <UserRound size={17} />
                Individual
              </button>

              <button
                type="button"
                onClick={() => handleAssignmentType("team")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  formData.assignmentType === "team"
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-accent)] shadow-md shadow-black/10"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-hover)]"
                }`}
              >
                <Users size={17} />
                Team
              </button>
            </div>

            {formData.assignmentType === "individual" ? (
              <div>
                <label className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
                  Select Employee *
                </label>

                <select
                  value={formData.assignedEmployeeIds[0] || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      assignedEmployeeIds: [e.target.value],
                      teamLeaderId: e.target.value,
                    }))
                  }
                  required
                  className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                >
                  <option value="">Choose employee</option>
                  {employeesForTasks.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - {employee.department}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
                    Select Team Members *
                  </label>

                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                    {employeesForTasks.map((employee) => (
                      <label
                        key={employee.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg p-2.5 transition hover:bg-[var(--color-surface-hover)]"
                      >
                        <input
                          type="checkbox"
                          checked={formData.assignedEmployeeIds.includes(
                            employee.id
                          )}
                          onChange={() =>
                            handleEmployeeSelection(employee.id)
                          }
                          className="h-4 w-4 rounded accent-[var(--color-accent-dark)]"
                        />

                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-accent-light)] text-xs font-bold text-[var(--color-accent-dark)]">
                          {employee.name
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                            {employee.name}
                          </p>
                          <p className="text-xs text-[var(--color-text-muted)]">
                            {employee.department}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {selectedEmployees.length > 0 && (
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--color-text-secondary)]">
                      <Crown size={16} className="text-[var(--color-warning)]" />
                      Select Team Leader *
                    </label>

                    <select
                      name="teamLeaderId"
                      value={formData.teamLeaderId}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
                    >
                      {selectedEmployees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name} - {employee.department}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </>
            )}

            {selectedEmployees.length > 0 && (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Selected Employees ({selectedEmployees.length})
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedEmployees.map((employee) => (
                    <span
                      key={employee.id}
                      className="rounded-lg bg-[var(--color-accent-light)] px-3 py-1.5 text-xs font-semibold text-[var(--color-accent-dark)]"
                    >
                      {employee.name}
                      {formData.assignmentType === "team" &&
                        employee.id === formData.teamLeaderId &&
                        " ★"}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Priority and Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--color-text-secondary)]">
                <Flag size={16} className="text-[var(--color-warning)]" />
                Priority
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--color-text-secondary)]">
              <CalendarDays size={16} className="text-[var(--color-accent-dark)]" />
              Due Date *
            </label>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15"
            />
          </div>

          </div>
          <FormActions onClose={onClose} disabled={selectedEmployees.length === 0}>Update Task</FormActions>
        </form>
      </div>
    </div>
  );
};

export default TaskEditModal;
