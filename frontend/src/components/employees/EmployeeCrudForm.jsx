import { useState } from "react";
import { AlertCircle, Building2, Mail, UserRound, X } from "lucide-react";
import { getApiErrorMessage } from "../../utils/apiError";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function EmployeeCrudForm({
  employee,
  departments,
  departmentsLoading,
  departmentsError,
  isSubmitting,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState(() => ({
    employeeCode: employee?.employeeCode ?? "",
    firstName: employee?.firstName ?? "",
    lastName: employee?.lastName ?? "",
    email: employee?.email ?? "",
    departmentId: employee?.departmentId ?? "",
    designation: employee?.designation ?? "",
    status: employee?.status ?? "Active",
    joiningDate: employee?.joiningDate?.slice(0, 10) ?? "",
    salary: employee?.salary?.toString() ?? "",
  }));
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const values = {
      employeeCode: formData.employeeCode.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      departmentId: formData.departmentId || null,
      designation: formData.designation.trim() || null,
      status: formData.status,
      joiningDate: formData.joiningDate || null,
      salary: formData.salary.trim() || null,
    };

    if (!values.employeeCode || !values.firstName || !values.lastName || !values.email) {
      setError("Employee code, first name, last name, and email are required.");
      return;
    }

    if (values.employeeCode.length > 32 || values.firstName.length > 100 || values.lastName.length > 100) {
      setError("Employee code must be at most 32 characters; names must be at most 100 characters.");
      return;
    }

    if (values.email.length > 255 || !emailPattern.test(values.email)) {
      setError("Enter a valid email address of at most 255 characters.");
      return;
    }

    if (values.designation && values.designation.length > 100) {
      setError("Designation must be at most 100 characters.");
      return;
    }

    if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(formData.salary.trim()) && formData.salary.trim()) {
      setError("Salary must be a non-negative amount with up to two decimal places.");
      return;
    }

    setError("");
    try {
      await onSave(values);
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Unable to save the employee. Please try again."));
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15 disabled:cursor-not-allowed disabled:opacity-60";
  const labelClass = "block text-sm font-semibold text-[var(--color-text-secondary)]";

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-form-title"
        className="w-full max-w-2xl overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        <header className="flex items-center justify-between gap-4 bg-[var(--color-primary)] px-6 py-5 text-white sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              Employee Management
            </p>
            <h2 id="employee-form-title" className="mt-1 text-xl font-bold sm:text-2xl">
              {employee ? "Edit Employee" : "Add Employee"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close employee form"
            className="rounded-xl border border-white/10 bg-white/10 p-2.5 transition hover:bg-white/20 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-5 px-6 py-7 sm:grid-cols-2 sm:px-8">
            <label className={labelClass}>
              Employee Code <span className="text-[var(--color-danger)]">*</span>
              <div className="relative mt-2">
                <UserRound size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  name="employeeCode"
                  value={formData.employeeCode}
                  onChange={handleChange}
                  maxLength={32}
                  required
                  disabled={isSubmitting}
                  autoComplete="off"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </label>

            <label className={labelClass}>
              Email <span className="text-[var(--color-danger)]">*</span>
              <div className="relative mt-2">
                <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={255}
                  required
                  disabled={isSubmitting}
                  autoComplete="email"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </label>

            <label className={labelClass}>
              First Name <span className="text-[var(--color-danger)]">*</span>
              <input
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                maxLength={100}
                required
                disabled={isSubmitting}
                autoComplete="given-name"
                className={`${inputClass} mt-2`}
              />
            </label>

            <label className={labelClass}>
              Last Name <span className="text-[var(--color-danger)]">*</span>
              <input
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                maxLength={100}
                required
                disabled={isSubmitting}
                autoComplete="family-name"
                className={`${inputClass} mt-2`}
              />
            </label>

            <label className={`${labelClass} sm:col-span-2`}>
              Department
              <div className="relative mt-2">
                <Building2 size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <select
                  name="departmentId"
                  value={formData.departmentId}
                  onChange={handleChange}
                  disabled={isSubmitting || departmentsLoading || Boolean(departmentsError)}
                  className={`${inputClass} appearance-none pl-11`}
                >
                  <option value="">No department</option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>
              {departmentsLoading && (
                <span className="mt-1 block text-xs font-normal text-[var(--color-text-muted)]">
                  Loading departments…
                </span>
              )}
              {departmentsError && (
                <span role="alert" className="mt-1 block text-xs font-normal text-[var(--color-danger)]">
                  {departmentsError}
                </span>
              )}
            </label>

            <label className={labelClass}>
              Designation
              <input
                name="designation"
                value={formData.designation}
                onChange={handleChange}
                maxLength={100}
                disabled={isSubmitting}
                className={`${inputClass} mt-2`}
              />
            </label>

            <label className={labelClass}>
              Employment Status
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`${inputClass} mt-2`}
              >
                {!["Active", "Inactive"].includes(formData.status) && (
                  <option value={formData.status}>{formData.status}</option>
                )}
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>

            <label className={labelClass}>
              Joining Date
              <input
                name="joiningDate"
                type="date"
                value={formData.joiningDate}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`${inputClass} mt-2`}
              />
            </label>

            <label className={labelClass}>
              Salary
              <input
                name="salary"
                type="number"
                min="0"
                step="0.01"
                value={formData.salary}
                onChange={handleChange}
                disabled={isSubmitting}
                className={`${inputClass} mt-2`}
              />
            </label>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)] sm:col-span-2">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          <footer className="flex justify-end gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:px-8">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || departmentsLoading || Boolean(departmentsError)}
              className="rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Saving…" : employee ? "Save Changes" : "Add Employee"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default EmployeeCrudForm;
