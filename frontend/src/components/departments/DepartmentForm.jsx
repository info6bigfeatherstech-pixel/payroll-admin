import { useState } from "react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { AlertCircle, Building2 } from "lucide-react";
import { getApiErrorMessage } from "../../utils/apiError";

function DepartmentForm({ department, isSubmitting, onClose, onSave }) {
  const [name, setName] = useState(department?.name ?? "");
  const [code, setCode] = useState(department?.code ?? "");
  const [description, setDescription] = useState(department?.description ?? "");
  const [isActive, setIsActive] = useState(department?.isActive ?? true);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const normalizedName = name.trim();
    if (!normalizedName) {
      setError("Department name is required.");
      return;
    }
    if (normalizedName.length < 2 || normalizedName.length > 80) {
      setError("Department name must be between 2 and 80 characters.");
      return;
    }

    setError("");
    try {
      await onSave({
        name: normalizedName,
        code: code.trim().toUpperCase(),
        description: description.trim() || null,
        ...(department && { isActive }),
      });
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Unable to save the department. Please try again."));
    }
  };

  return (
    <DirectoryDialog section="Organization" title={department ? "Edit Department" : "Add Department"}
      icon={Building2} onClose={onClose} busy={isSubmitting}>
      <form onSubmit={handleSubmit}>
          <fieldset className="grid gap-4" disabled={isSubmitting}>
            <FormSection title="Department details" icon={Building2}>
            <label className="block text-sm font-semibold text-[var(--color-text-secondary)]">
              Department name
              <input
                autoFocus
                name="name" placeholder="Engineering"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                maxLength={80}
                required
                disabled={isSubmitting}
                className={field}
              />
            </label>
            <label className="block text-sm font-semibold">
              Department code
              <input
                name="code" placeholder="ENG"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                required
                maxLength={50}
                pattern="[A-Z][A-Z0-9_]{1,49}"
                title="Use 2-50 letters, numbers or underscores, starting with a letter."
                disabled={isSubmitting}
                className={field}
              />
            </label>
            <label className="col-span-full">
              Description (optional)
              <textarea
                name="description" placeholder="What does this department handle?"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={255}
                disabled={isSubmitting}
                className={field}
              />
            </label>
            </FormSection>
            {department && !department.isActive && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={isActive} disabled={isSubmitting}
                  onChange={(event) => setIsActive(event.target.checked)} />
                Reactivate department
              </label>
            )}
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </fieldset>
          <FormActions onClose={onClose} busy={isSubmitting}>
            {isSubmitting ? "Saving..." : department ? "Save Changes" : "Add Department"}
          </FormActions>
      </form>
    </DirectoryDialog>
  );
}

export default DepartmentForm;
