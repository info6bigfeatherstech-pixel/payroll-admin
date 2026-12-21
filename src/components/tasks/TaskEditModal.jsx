import { useEffect, useState } from "react";
import {
  X,
  ClipboardList,
  UserRound,
  Users,
  CalendarDays,
  Flag,
  AlignLeft,
  Crown,
} from "lucide-react";

import { employeesForTasks } from "../../data/taskData";

const TaskEditModal = ({ task, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignmentType: "individual",
    assignedEmployeeIds: [],
    teamLeaderId: "",
    priority: "Medium",
    status: "Pending",
    dueDate: "",
  });

  useEffect(() => {
    if (task) {
      const assignedEmployees =
        task.assignedEmployees?.length > 0
          ? task.assignedEmployees
          : employeesForTasks.filter(
              (employee) => employee.id === task.employeeId
            );

      setFormData({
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
      });
    }
  }, [task]);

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
    <div className="fixed left-0 top-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xl sm:p-5">
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl">

        {/* Header */}
        <div className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-r from-blue-50 via-white to-indigo-50 px-6 py-5 sm:px-8">
          <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-blue-200/30 blur-2xl" />

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
                <ClipboardList size={23} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Edit Task
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update task details and assignment.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-h-[75vh] space-y-6 overflow-y-auto p-6 sm:p-8"
        >
          {/* Task Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AlignLeft size={18} className="text-blue-600" />
              <h3 className="font-bold text-slate-800">
                Task Information
              </h3>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Task Title *
              </label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter task title"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="3"
                placeholder="Describe the task..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Assignment */}
          <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-blue-600" />
              <h3 className="font-bold text-slate-800">
                Task Assignment
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleAssignmentType("individual")}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                  formData.assignmentType === "individual"
                    ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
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
                    ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                }`}
              >
                <Users size={17} />
                Team
              </button>
            </div>

            {formData.assignmentType === "individual" ? (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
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
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select Team Members *
                  </label>

                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3">
                    {employeesForTasks.map((employee) => (
                      <label
                        key={employee.id}
                        className="flex cursor-pointer items-center gap-3 rounded-lg p-2.5 transition hover:bg-blue-50"
                      >
                        <input
                          type="checkbox"
                          checked={formData.assignedEmployeeIds.includes(
                            employee.id
                          )}
                          onChange={() =>
                            handleEmployeeSelection(employee.id)
                          }
                          className="h-4 w-4 rounded accent-blue-600"
                        />

                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                          {employee.name
                            .split(" ")
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)}
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {employee.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {employee.department}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {selectedEmployees.length > 0 && (
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Crown size={16} className="text-amber-500" />
                      Select Team Leader *
                    </label>

                    <select
                      name="teamLeaderId"
                      value={formData.teamLeaderId}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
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
              <div className="rounded-xl border border-blue-100 bg-white p-3">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Selected Employees ({selectedEmployees.length})
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedEmployees.map((employee) => (
                    <span
                      key={employee.id}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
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
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Flag size={16} className="text-orange-500" />
                Priority
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <CalendarDays size={16} className="text-blue-600" />
              Due Date *
            </label>

            <input
              type="date"
              name="dueDate"
              value={formData.dueDate}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={selectedEmployees.length === 0}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
            >
              Update Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskEditModal;