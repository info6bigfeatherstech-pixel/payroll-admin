import { useState } from "react";
import {
  X,
  UserRound,
  BriefcaseBusiness,
  Mail,
  Phone,
  CalendarDays,
  Building2,
  BadgeIndianRupee,
  UserCheck,
  AlertCircle,
  MapPin,
  Users,
  Contact,
  Calendar,
  Clock,
} from "lucide-react";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  emergencyContact: "",
  department: "",
  designation: "",
  joiningDate: "",
  salary: "",
  employmentType: "Full-time",
  workLocation: "",
  reportingManager: "",
  status: "Active",
};

const inputClass =
  "w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 pl-11 text-sm font-medium text-[var(--color-text-primary)] outline-none transition-all placeholder:font-normal placeholder:text-[var(--color-text-muted)] hover:border-[var(--color-border-hover)] focus:border-[var(--color-accent-dark)] focus:bg-[var(--color-surface)] focus:ring-4 focus:ring-[var(--color-accent)]/15";

const labelClass = "block text-sm font-semibold text-[var(--color-text-secondary)]";

const iconClass =
  "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-light)]";

const InputField = ({
  formData,
  handleChange,
  label,
  name,
  icon: Icon,
  type = "text",
  placeholder,
  required = false,
  ...props
}) => (
  <label className={labelClass}>
    {label}{" "}
    {required && (
      <span className="text-[var(--color-danger)]">*</span>
    )}
    <div className="relative mt-2">
      <Icon size={17} className={iconClass} />
      <input
        type={type}
        name={name}
        value={formData[name] ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        className={inputClass}
        required={required}
        {...props}
      />
    </div>
  </label>
);

const SelectField = ({
  formData,
  handleChange,
  label,
  name,
  icon: Icon,
  options,
  required = false,
}) => (
  <label className={labelClass}>
    {label}{" "}
    {required && (
      <span className="text-[var(--color-danger)]">*</span>
    )}
    <div className="relative mt-2">
      <Icon size={17} className={iconClass} />
      <select
        name={name}
        value={formData[name] ?? ""}
        onChange={handleChange}
        className={`${inputClass} appearance-none`}
        required={required}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[var(--color-text-muted)]">
        ▼
      </span>
    </div>
  </label>
);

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

function EmployeeForm({ employee, departments, onClose, onSave, canViewCompensation = true, canEditCompensation = true }) {
  const [formData, setFormData] = useState(() => ({ ...emptyForm, ...employee }));
  const [previous, setPrevious] = useState(employee);
  const [error, setError] = useState("");

  if (previous !== employee) {
    setPrevious(employee);
    setFormData(employee ? { ...emptyForm, ...employee } : emptyForm);
    setError("");
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.department ||
      !formData.designation.trim() ||
      !formData.joiningDate ||
      (canEditCompensation && !formData.salary)
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (
      formData.emergencyContact &&
      !/^\d{10}$/.test(formData.emergencyContact)
    ) {
      setError("Emergency contact must contain exactly 10 digits.");
      return;
    }

    if (canEditCompensation && Number(formData.salary) <= 0) {
      setError("Salary must be greater than zero.");
      return;
    }

    setError("");

    onSave({
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      designation: formData.designation.trim(),
      salary: canEditCompensation ? Number(formData.salary) : (employee?.salary ?? 0),
    });
  };

  return (
    <div
      className="form-overlay fixed inset-0 z-[100000] flex w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">

        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-[var(--color-primary)] px-6 py-6 sm:px-8">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.04]" />
          <div className="absolute -bottom-24 right-32 h-44 w-44 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-primary)]">
                <UserRound size={23} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Employee Management
                </p>
                <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  {employee ? "Edit Employee" : "Add New Employee"}
                </h2>
                <p className="mt-1 text-xs text-white/70">
                  Manage personal and professional employee information.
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

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-8 overflow-y-auto px-6 py-7 sm:px-8">

            {/* Personal Details */}
            <section>
              <SectionHeading
                icon={UserRound}
                title="Personal Information"
                description="Basic personal and contact details"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <InputField {...{ formData, handleChange }}
                  label="Full Name"
                  name="name"
                  icon={UserRound}
                  placeholder="Enter full name"
                  required
                />

                <InputField {...{ formData, handleChange }}
                  label="Email Address"
                  name="email"
                  icon={Mail}
                  type="email"
                  placeholder="employee@example.com"
                  required
                />

                <InputField {...{ formData, handleChange }}
                  label="Phone Number"
                  name="phone"
                  icon={Phone}
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  required
                />

                <InputField {...{ formData, handleChange }}
                  label="Date of Birth"
                  name="dateOfBirth"
                  icon={Calendar}
                  type="date"
                />

                <SelectField {...{ formData, handleChange }}
                  label="Gender"
                  name="gender"
                  icon={Users}
                  options={["Male", "Female", "Other", "Prefer not to say"]}
                />

                <InputField {...{ formData, handleChange }}
                  label="Emergency Contact"
                  name="emergencyContact"
                  icon={Contact}
                  type="tel"
                  placeholder="Emergency contact number"
                  maxLength={10}
                />

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Residential Address
                    <div className="relative mt-2">
                      <MapPin
                        size={17}
                        className="absolute left-4 top-4 text-[var(--color-text-light)]"
                      />
                      <textarea
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows={2}
                        placeholder="Enter employee residential address"
                        className={`${inputClass} resize-none`}
                      />
                    </div>
                  </label>
                </div>
              </div>
            </section>

            <div className="border-t border-[var(--color-border)]" />

            {/* Employment Details */}
            <section>
              <SectionHeading
                icon={BriefcaseBusiness}
                title="Employment Information"
                description="Employee role, department and work details"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField {...{ formData, handleChange }}
                  label="Department"
                  name="department"
                  icon={Building2}
                  options={departments}
                  required
                />

                <InputField {...{ formData, handleChange }}
                  label="Designation"
                  name="designation"
                  icon={BriefcaseBusiness}
                  placeholder="e.g. HR Manager"
                  required
                />

                <InputField {...{ formData, handleChange }}
                  label="Joining Date"
                  name="joiningDate"
                  icon={CalendarDays}
                  type="date"
                  required
                />

                <SelectField {...{ formData, handleChange }}
                  label="Employment Type"
                  name="employmentType"
                  icon={Clock}
                  options={[
                    "Full-time",
                    "Part-time",
                    "Contract",
                    "Internship",
                    "Temporary",
                  ]}
                />

                {canViewCompensation && <InputField {...{ formData, handleChange }}
                  label="Monthly Salary (₹)"
                  name="salary"
                  icon={BadgeIndianRupee}
                  type="number"
                  min="1"
                  placeholder="Enter monthly salary"
                  required={canEditCompensation}
                  readOnly={!canEditCompensation}
                />}

                <InputField {...{ formData, handleChange }}
                  label="Work Location"
                  name="workLocation"
                  icon={MapPin}
                  placeholder="e.g. Delhi Office"
                />

                <InputField {...{ formData, handleChange }}
                  label="Reporting Manager"
                  name="reportingManager"
                  icon={Users}
                  placeholder="Enter manager name"
                />

                <SelectField {...{ formData, handleChange }}
                  label="Employment Status"
                  name="status"
                  icon={UserCheck}
                  options={["Active", "Inactive"]}
                />
              </div>
            </section>

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-[var(--color-text-muted)]">
              <span className="text-[var(--color-danger)]">*</span> Required fields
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
                className="rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-md transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-lg active:translate-y-0"
              >
                {employee ? "Save Changes" : "Add Employee"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeForm;
