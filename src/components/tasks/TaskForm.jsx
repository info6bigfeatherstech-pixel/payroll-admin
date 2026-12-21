import { useState } from "react";
import {
  X,
  ClipboardList,
  UserRound,
  Users,
  CalendarDays,
  Flag,
  AlignLeft,
  CheckCircle2,
  Crown,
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // Change assignment type
  const handleAssignmentTypeChange = (type) => {
    setFormData((prev) => ({
      ...prev,
      assignmentType: type,
      assignedEmployeeIds: [],
      teamLeaderId: "",
    }));

    setError("");
  };

  // Select individual employee
  const handleIndividualSelect = (employeeId) => {
    setFormData((prev) => ({
      ...prev,
      assignedEmployeeIds: employeeId ? [employeeId] : [],
      teamLeaderId: employeeId,
    }));

    setError("");
  };

  // Select multiple team members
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

      // Backward-compatible fields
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
      className="fixed left-0 top-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xl sm:p-5"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-5 sm:px-7">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Assign New Task
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Create a task and assign responsibilities.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600 transition hover:bg-blue-100 active:scale-95"
          >
            <X size={19} />
          </button>

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">

          {/* Task Information */}
          <section className="space-y-4">

            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ClipboardList size={17} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Task Information
              </h3>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Task Title *
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter task title"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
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
                placeholder="Describe the task and instructions..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

          </section>

          {/* Assignment Section */}
          <section className="space-y-4">

            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Users size={17} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Task Assignment
              </h3>
            </div>

            {/* Assignment Type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Assignment Type *
              </label>

              <div className="grid grid-cols-2 gap-3">

                <button
                  type="button"
                  onClick={() => handleAssignmentTypeChange("individual")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    formData.assignmentType === "individual"
                      ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <UserRound size={18} />
                  Individual
                </button>

                <button
                  type="button"
                  onClick={() => handleAssignmentTypeChange("team")}
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                    formData.assignmentType === "team"
                      ? "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-blue-100"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <Users size={18} />
                  Team
                </button>

              </div>
            </div>

            {/* Individual Selection */}
            {formData.assignmentType === "individual" && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Employee *
                </label>

                <select
                  value={formData.assignedEmployeeIds[0] || ""}
                  onChange={(e) => handleIndividualSelect(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                >
                  <option value="">Select Employee</option>

                  {employeesForTasks.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - {employee.department}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Team Selection */}
            {formData.assignmentType === "team" && (
              <div className="space-y-4">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Select Team Members *
                  </label>

                  <div className="max-h-52 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">

                    {employeesForTasks.map((employee) => {
                      const checked = formData.assignedEmployeeIds.includes(
                        employee.id
                      );

                      return (
                        <label
                          key={employee.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                            checked
                              ? "border-blue-200 bg-blue-50"
                              : "border-transparent bg-white hover:border-slate-200"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              handleTeamMemberChange(employee.id)
                            }
                            className="h-4 w-4 accent-blue-600"
                          />

                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                            {employee.name
                              .split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-700">
                              {employee.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {employee.id} • {employee.department}
                            </p>
                          </div>

                          {checked && (
                            <CheckCircle2
                              size={18}
                              className="text-blue-600"
                            />
                          )}
                        </label>
                      );
                    })}

                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {selectedEmployees.length} team member(s) selected
                  </p>
                </div>

                {/* Team Leader */}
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
                    disabled={selectedEmployees.length === 0}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Team Leader</option>

                    {selectedEmployees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name} - {employee.department}
                      </option>
                    ))}
                  </select>

                  <p className="mt-1.5 text-xs text-slate-400">
                    The team leader must be one of the selected members.
                  </p>
                </div>

              </div>
            )}

            {/* Selected Employee Preview */}
            {selectedEmployees.length > 0 && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">

                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-blue-700">
                  Assigned {formData.assignmentType === "team" ? "Team" : "Employee"}
                </p>

                <div className="flex flex-wrap gap-2">
                  {selectedEmployees.map((employee) => (
                    <span
                      key={employee.id}
                      className="rounded-lg border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {employee.name}
                      {employee.id === formData.teamLeaderId && " ★"}
                    </span>
                  ))}
                </div>

              </div>
            )}

          </section>

          {/* Priority and Due Date */}
          <section className="space-y-4">

            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <CalendarDays size={17} className="text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">
                Schedule & Priority
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Flag size={15} className="text-slate-400" />
                  Priority
                </label>

                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <CalendarDays size={15} className="text-slate-400" />
                  Due Date *
                </label>

                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  min={minDate}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

            </div>
          </section>

          {/* Validation Error */}
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
              {error}
            </div>
          )}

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
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 active:translate-y-0"
            >
              <ClipboardList size={17} />
              Assign Task
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default TaskForm;