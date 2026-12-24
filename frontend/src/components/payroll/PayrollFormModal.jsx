import { X } from "lucide-react";

function PayrollFormModal({ title, description, icon: Icon, children, onClose, onSubmit, submitLabel }) {
  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="payroll-form-title" className="my-auto w-full max-w-xl overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">
        <header className="flex items-center justify-between gap-4 bg-[var(--color-primary)] px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
              <Icon size={20} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">Payroll Management</p>
              <h2 id="payroll-form-title" className="text-lg font-bold">{title}</h2>
              <p className="mt-0.5 text-xs text-white/70">{description}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close payroll form" className="rounded-xl border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20">
            <X size={18} />
          </button>
        </header>

        <form onSubmit={onSubmit}>
          <div className="space-y-4 p-5 sm:p-6">{children}</div>
          <footer className="flex justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:px-6">
            <button type="button" onClick={onClose} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)] shadow-sm hover:bg-[var(--color-primary-hover)]">
              {submitLabel}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export const payrollInputClass = "mt-1.5 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15";
export const payrollLabelClass = "block text-xs font-semibold text-[var(--color-text-secondary)]";

export default PayrollFormModal;
