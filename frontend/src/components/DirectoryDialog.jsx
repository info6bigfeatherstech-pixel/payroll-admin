import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { KeyRound, X } from "lucide-react";

export const field = "form-control mt-1.5 block w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3.5 py-3 text-sm font-normal text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-4 focus:ring-[var(--color-accent)]/15 disabled:opacity-60";
export const action = "primary-action rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-accent)] shadow-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50";

export function FormHeader({ icon: Icon, section, title, onClose, busy, headerAction }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-4 bg-[var(--color-primary)] px-5 py-4 text-white sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">{section}</p>
          <h2 className="text-lg font-bold">{title}</h2>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" aria-label="Close" disabled={busy} onClick={onClose}
          className="rounded-xl border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20 disabled:opacity-50">
          <X size={18} />
        </button>
        {headerAction}
      </div>
    </header>
  );
}

export function FormActions({ onClose, children, busy, disabled, onConfirm, danger = false }) {
  return (
    <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:px-6">
      <button type="button" onClick={onClose} disabled={busy}
        className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)] disabled:opacity-50">
        Cancel
      </button>
      <button type={onConfirm ? "button" : "submit"} onClick={onConfirm} disabled={busy || disabled} className={danger ? "danger-action" : action}>
        {children}
      </button>
    </footer>
  );
}

export default function DirectoryDialog({ title, section = "Account security", icon = KeyRound, onClose, busy, children, wide, headerAction }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  // Keep page spacing and entrance animations outside the modal layout.
  return createPortal(
    <dialog ref={ref} aria-label={title} onCancel={event => {
      event.preventDefault();
      if (!busy) onClose();
    }} className={"form-shell directory-dialog w-[94vw] overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] text-sm text-[var(--color-text-primary)] shadow-2xl " + (wide ? "max-w-2xl" : "max-w-xl")}>
      <FormHeader {...{ icon, section, title, onClose, busy, headerAction }} />
      <div className="min-h-0 overflow-y-auto">{children}</div>
    </dialog>,
    document.body,
  );
}

export function FormSection({ title, icon: Icon, children }) {
  return <section className="form-group" aria-label={title}>
    <h3 className="form-section"><span><Icon size={16} aria-hidden="true" /></span>{title}</h3>
    <div className="form-fields">{children}</div>
  </section>;
}

export function PasswordFields() {
  return <>
    <label>Temporary password
      <input className={field} type="password" name="password" autoComplete="new-password"
        pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,72}" required minLength={8} maxLength={72} />
    </label>
    <label>Confirm password
      <input className={field} type="password" name="confirm" autoComplete="new-password" required maxLength={72} />
    </label>
    <p className="form-hint">Use 8–72 characters with uppercase, lowercase and a number.</p>
  </>;
}
