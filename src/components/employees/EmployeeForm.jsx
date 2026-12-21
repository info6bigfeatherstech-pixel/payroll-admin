import { useEffect, useState } from "react";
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

import { departments } from "../../data/dummyData";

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

function EmployeeForm({ employee, onClose, onSave }) {
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    setFormData(employee ? { ...emptyForm, ...employee } : emptyForm);
    setError("");
  }, [employee]);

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
      !formData.salary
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

    if (Number(formData.salary) <= 0) {
      setError("Salary must be greater than zero.");
      return;
    }

    setError("");

    onSave({
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      designation: formData.designation.trim(),
      salary: Number(formData.salary),
    });
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pl-11 text-sm font-medium text-slate-700 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

  const labelClass = "block text-sm font-semibold text-slate-600";

  const iconClass =
    "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400";

  const InputField = ({
    label,
    name,
    icon: Icon,
    type = "text",
    placeholder,
    required = false,
    ...props
  }) => (
    <label className={labelClass}>
      {label} {required && <span className="text-red-500">*</span>}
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
    label,
    name,
    icon: Icon,
    options,
    required = false,
  }) => (
    <label className={labelClass}>
      {label} {required && <span className="text-red-500">*</span>}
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
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
          ▼
        </span>
      </div>
    </label>
  );

  const SectionHeading = ({ icon: Icon, title, description }) => (
    <div className="mb-5 flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon size={19} />
      </div>
      <div>
        <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed left-0 top-0 z-[9999] flex h-screen w-screen items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl">
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#111c32] via-[#172744] to-[#263b65] px-6 py-6 sm:px-8">
          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/5" />

          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
                <UserRound size={23} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-200">
                  Employee Management
                </p>
                <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  {employee ? "Edit Employee" : "Add New Employee"}
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Manage personal and professional employee information.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:bg-white/20"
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
                <InputField
                  label="Full Name"
                  name="name"
                  icon={UserRound}
                  placeholder="Enter full name"
                  required
                />
                <InputField
                  label="Email Address"
                  name="email"
                  icon={Mail}
                  type="email"
                  placeholder="employee@example.com"
                  required
                />
                <InputField
                  label="Phone Number"
                  name="phone"
                  icon={Phone}
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  required
                />
                <InputField
                  label="Date of Birth"
                  name="dateOfBirth"
                  icon={Calendar}
                  type="date"
                />

                <SelectField
                  label="Gender"
                  name="gender"
                  icon={Users}
                  options={["Male", "Female", "Other", "Prefer not to say"]}
                />

                <InputField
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
                        className="absolute left-4 top-4 text-slate-400"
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

            <div className="border-t border-slate-100" />

            {/* Employment Details */}
            <section>
              <SectionHeading
                icon={BriefcaseBusiness}
                title="Employment Information"
                description="Employee role, department and work details"
              />

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <SelectField
                  label="Department"
                  name="department"
                  icon={Building2}
                  options={departments}
                  required
                />

                <InputField
                  label="Designation"
                  name="designation"
                  icon={BriefcaseBusiness}
                  placeholder="e.g. HR Manager"
                  required
                />

                <InputField
                  label="Joining Date"
                  name="joiningDate"
                  icon={CalendarDays}
                  type="date"
                  required
                />

                <SelectField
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

                <InputField
                  label="Monthly Salary (₹)"
                  name="salary"
                  icon={BadgeIndianRupee}
                  type="number"
                  min="1"
                  placeholder="Enter monthly salary"
                  required
                />

                <InputField
                  label="Work Location"
                  name="workLocation"
                  icon={MapPin}
                  placeholder="e.g. Delhi Office"
                />

                <InputField
                  label="Reporting Manager"
                  name="reportingManager"
                  icon={Users}
                  placeholder="Enter manager name"
                />

                <SelectField
                  label="Employment Status"
                  name="status"
                  icon={UserCheck}
                  options={["Active", "Inactive"]}
                />
              </div>
            </section>

            {error && (
              <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-slate-400">* Required fields</p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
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
