import { useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { getApiErrorMessage } from "../../utils/apiError";

function DepartmentForm({ department, isSubmitting, onClose, onSave }) {
  const [name, setName] = useState(department?.name ?? "");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const normalizedName = name.trim();
    if (!normalizedName) {
      setError("Department name is required.");
      return;
    }
    if (normalizedName.length > 100) {
      setError("Department name must be no longer than 100 characters.");
      return;
    }

    setError("");
    try {
      await onSave({ name: normalizedName });
    } catch (saveError) {
      setError(getApiErrorMessage(saveError, "Unable to save the department. Please try again."));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-xl"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-form-title"
        className="w-full max-w-lg overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        <header className="flex items-center justify-between gap-4 bg-[var(--color-primary)] px-6 py-5 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
              Department Management
            </p>
            <h2 id="department-form-title" className="mt-1 text-xl font-bold">
              {department ? "Edit Department" : "Add Department"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close department form"
            className="rounded-xl border border-white/10 bg-white/10 p-2.5 transition hover:bg-white/20 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-6">
            <label className="block text-sm font-semibold text-[var(--color-text-secondary)]">
              Department Name <span className="text-[var(--color-danger)]">*</span>
              <input
                autoFocus
                name="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                maxLength={100}
                required
                disabled={isSubmitting}
                className="mt-2 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15 disabled:opacity-60"
              />
            </label>
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}
          </div>

          <footer className="flex justify-end gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4">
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
              disabled={isSubmitting}
              className="rounded-xl bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Saving…" : department ? "Save Changes" : "Add Department"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default DepartmentForm;
