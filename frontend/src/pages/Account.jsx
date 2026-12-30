import { KeyRound } from "lucide-react";
import { field, action, FormSection } from "../components/DirectoryDialog";
import { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { changePassword, logout } from "../services/team";
import { useAccountDetailsQuery } from "../services/directoryApi";

export default function Account({ limited, passwordRequired }) {
  const { user, role, isPlatformAdmin } = useWorkspace();
  const { currentData, isError } = useAccountDetailsQuery(user.id, { refetchOnMountOrArgChange: 60 });
  const account = currentData ?? user;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const fields = event.currentTarget.elements;
    if (fields.newPassword.value !== fields.confirm.value) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await changePassword({ currentPassword: fields.currentPassword.value, newPassword: fields.newPassword.value });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const standalone = limited || passwordRequired;
  return (
    <section className={"form-shell overflow-hidden rounded-3xl border border-[var(--color-border)] " + (standalone ? "mx-auto my-3 sm:my-8 max-w-lg shadow-lg" : "bg-[var(--color-surface)] shadow-sm")}>
      <header className={"flex items-center gap-3 px-5 py-5 sm:px-6 " + (standalone ? "bg-[var(--color-primary)] text-white" : "bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-accent-light)] text-[var(--color-text-primary)]")}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]"><KeyRound size={20}/></span>
        <div className="min-w-0">
        <p className={"text-[10px] font-bold uppercase tracking-wider " + (standalone ? "text-[var(--color-accent)]" : "text-[var(--color-text-secondary)]")}>{account.role?.name}</p>
        <h1 className="text-xl font-bold">{account.fullName}</h1>
        <p className="break-all text-sm">{account.email}</p>
        {isError && <p role="status">Could not refresh account details. Showing saved details.</p>}
        </div>
      </header>
      <form onSubmit={submit}>
        <div className="space-y-4 p-5 text-sm sm:p-6">
        {(passwordRequired || account.mustChangePassword) && <p role="status" className="rounded-xl bg-[var(--color-accent-light)] p-3 text-[var(--color-accent-dark)]">Change your temporary password to access your workspace. Then sign in again with your new password.</p>}
        {limited && <p>{role && !isPlatformAdmin ? "No employee record matches your work email." : "Workspace access is not configured for your role."}</p>}
        <FormSection title="Change password" icon={KeyRound}>
        {[["currentPassword", "Current password"], ["newPassword", "New password"], ["confirm", "Confirm new password"]].map(([name, label]) => (
          <label key={name} className={((standalone || name === "currentPassword") ? "col-span-full " : "") + "block text-xs font-semibold text-[var(--color-text-secondary)]"}>{label}
            <input className={field}
              type="password" name={name} required maxLength={72} autoComplete={name === "currentPassword" ? "current-password" : "new-password"} />
          </label>
        ))}
        </FormSection>
        <p className="form-hint">Use 8–72 characters including uppercase, lowercase and a number. Sign in again after saving.</p>
        {error && <p role="alert" className="rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]">{error}</p>}
        </div>
        <footer className="flex justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:px-6">
          <button type="button" disabled={busy} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]" onClick={logout}>Logout</button>
          <button disabled={busy} className={action}>Save Password</button>
        </footer>
      </form>
    </section>
  );
}
