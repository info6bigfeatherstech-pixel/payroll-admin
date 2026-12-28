import { useState } from "react";
import {
  AlertCircle,
  HeartPulse,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useUpdateEmployeeProfileMutation } from "../../services/employeeApi";
import { getApiErrorMessage } from "../../utils/apiError";

function createProfileForm(employee, profile) {
  return {
    email: profile?.email ?? employee.email ?? "",
    phone: profile?.phone ?? "",
    address: profile?.address ?? "",
    dateOfBirth: profile?.dateOfBirth?.slice(0, 10) ?? "",
    bloodGroup: profile?.bloodGroup ?? "",
    emergencyContactName: profile?.emergencyContactName ?? "",
    emergencyContactRelation: profile?.emergencyContactRelation ?? "",
    emergencyContactPhone: profile?.emergencyContactPhone ?? "",
  };
}

export default function EmployeeProfileCard({ employee, profile, readOnly = false }) {
  const { addNotification } = useWorkspace();
  const [updateEmployeeProfile, { isLoading }] = useUpdateEmployeeProfileMutation();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState(() => createProfileForm(employee, profile));
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const save = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await updateEmployeeProfile({ id: employee.id, body: form }).unwrap();
      addNotification(
        employee.employeeId,
        "Profile updated",
        "Your personal and emergency contact details were updated.",
        "success",
      );
      setEditing(false);
      setMessage("Your profile details have been saved.");
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Unable to save your profile. Please try again."));
    }
  };

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent-light)] disabled:cursor-not-allowed disabled:opacity-60";
  const fields = [
    ["Email", "email", "email", 255],
    ["Phone", "phone", "tel", 20],
    ["Date of birth", "dateOfBirth", "date"],
    ["Address", "address", "text", 2000],
    ["Emergency contact name", "emergencyContactName", "text", 100],
    ["Relationship", "emergencyContactRelation", "text", 50],
    ["Emergency contact phone", "emergencyContactPhone", "tel", 20],
  ];

  return (
    <section className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <UserRound size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">My profile</h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {readOnly ? "Account email" : "Personal and emergency contact details"}
            </p>
          </div>
        </div>
        {!readOnly && <button
          type="button"
          disabled={isLoading}
          onClick={() => {
            if (!editing) setForm(createProfileForm(employee, profile));
            setEditing((value) => !value);
            setMessage("");
            setError("");
          }}
          className="flex items-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {editing ? <X size={14} /> : <Pencil size={14} />}
          {editing ? "Cancel" : "Edit profile"}
        </button>}
      </div>

      {message && (
        <p role="status" className="mb-3 rounded-lg bg-[var(--color-success-bg)] px-3 py-2 text-xs text-[var(--color-success)]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger)]">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}

      {editing ? (
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
          {fields.map(([label, key, type, maxLength]) => (
            <label key={key} className="text-[11px] font-semibold text-[var(--color-text-secondary)]">
              {label}
              <input
                type={type}
                maxLength={maxLength}
                required={key === "email" || key === "phone"}
                disabled={isLoading}
                value={form[key]}
                onChange={(event) => update(key, event.target.value)}
                className={fieldClass}
              />
            </label>
          ))}
          <label className="text-[11px] font-semibold text-[var(--color-text-secondary)]">
            Blood group
            <select
              value={form.bloodGroup}
              disabled={isLoading}
              onChange={(event) => update("bloodGroup", event.target.value)}
              className={fieldClass}
            >
              <option value="">Select blood group</option>
              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                <option key={group} value={group}>{group}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end sm:col-span-2">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={14} />
              {isLoading ? "Saving…" : "Save profile"}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            [Mail, profile?.email || "Email not added"],
            [Phone, profile?.phone || "Phone not added"],
            [MapPin, profile?.address || "Address not added"],
            [HeartPulse, profile?.bloodGroup || "Blood group not added"],
          ].filter(([Icon]) => !readOnly || Icon === Mail).map(([Icon, value], index) => (
            <div key={index} className="flex min-w-0 items-center gap-2.5 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-3">
              <Icon size={15} className="shrink-0 text-[var(--color-accent-dark)]" />
              <span className="truncate text-xs text-[var(--color-text-secondary)]">{value}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
