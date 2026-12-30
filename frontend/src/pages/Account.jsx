import { Eye, EyeOff, KeyRound, Mail, ShieldCheck, UserRound } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { ROLE_LABELS } from "../auth/permissions";
import { field, action, FormSection } from "../components/DirectoryDialog";
import { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext";
import { changePassword, logout } from "../services/team";
import { useAccountDetailsQuery } from "../services/directoryApi";

function PlatformProfile({ account, role, isError, children }) {
  const initials = account.fullName?.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return <div className="space-y-5">
    <PageHeader icon={UserRound} section="Platform Admin" title="My Profile" />
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(16rem,1fr)_minmax(0,2fr)]">
      <section aria-label="Profile details" className="min-w-0 overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-sm">
        <div className="h-20 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-hover)]" />
        <div className="-mt-10 px-6 pb-6">
          <div aria-hidden="true" className="grid size-20 place-items-center rounded-3xl border-4 border-white bg-[var(--color-accent)] text-2xl font-bold text-[var(--color-primary)]">
            {initials || <UserRound size={30} />}
          </div>
          <h2 className="mt-3 text-xl font-bold [overflow-wrap:anywhere]">{account.fullName || account.email}</h2>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-light)] px-3 py-1 text-xs font-semibold">
            <ShieldCheck size={15} />{ROLE_LABELS[role]}
          </p>
          <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <p className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]"><Mail size={15} />Email address</p>
            <p className="mt-1.5 text-sm [overflow-wrap:anywhere]">{account.email}</p>
          </div>
          {isError && <p role="status" className="mt-3 text-xs">Could not refresh account details. Showing saved details.</p>}
        </div>
      </section>
      <section aria-label="Account security" className="form-shell min-w-0 overflow-hidden !shadow-sm">{children}</section>
    </div>
  </div>;
}

export default function Account({ limited, passwordRequired }) {
  const { user, role, isPlatformAdmin } = useWorkspace();
  const { currentData, isError } = useAccountDetailsQuery(user.id, { refetchOnMountOrArgChange: 60 });
  const account = currentData ?? user;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState({});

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
  const platformProfile = isPlatformAdmin && !standalone;
  const form = (
      <form onSubmit={submit}>
        <div className="space-y-4 p-5 text-sm sm:p-6">
        {(passwordRequired || account.mustChangePassword) && <p role="status" className="rounded-xl bg-[var(--color-accent-light)] p-3 text-[var(--color-accent-dark)]">Change your temporary password to access your workspace. Then sign in again with your new password.</p>}
        {limited && <p>{role && !isPlatformAdmin ? "No employee record matches your work email." : "Workspace access is not configured for your role."}</p>}
        <FormSection title="Change password" icon={KeyRound}>
        {[["currentPassword", "Current password"], ["newPassword", "New password"], ["confirm", "Confirm new password"]].map(([name, label]) => (
          <label key={name} className={((standalone || name === "currentPassword") ? "col-span-full " : "") + "block text-xs font-semibold text-[var(--color-text-secondary)]"}>{label}
            {platformProfile ? <span className="relative block">
              <input className={field + " !pr-11"} aria-label={label}
                type={visible[name] ? "text" : "password"} name={name} required maxLength={72} autoComplete={name === "currentPassword" ? "current-password" : "new-password"} />
              <button type="button" aria-label={`${visible[name] ? "Hide" : "Show"} ${label.toLowerCase()}`}
                className="absolute inset-y-0 right-1 mt-1.5 grid w-10 place-items-center rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
                onClick={() => setVisible(previous => ({ ...previous, [name]: !previous[name] }))}>
                {visible[name] ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span> : <input className={field}
              type="password" name={name} required maxLength={72} autoComplete={name === "currentPassword" ? "current-password" : "new-password"} />}
          </label>
        ))}
        </FormSection>
        <p className="form-hint">Use 8–72 characters including uppercase, lowercase and a number. Sign in again after saving.</p>
        {error && <p role="alert" className="rounded-xl bg-[var(--color-danger-bg)] px-3 py-2.5 text-xs text-[var(--color-danger)]">{error}</p>}
        </div>
        <footer className="flex justify-end gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4 sm:px-6">
          {!platformProfile && <button type="button" disabled={busy} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)]" onClick={logout}>Logout</button>}
          <button type="submit" disabled={busy} className={action}>{platformProfile && busy ? "Saving…" : "Save Password"}</button>
        </footer>
      </form>
  );
  if (platformProfile) return <PlatformProfile account={account} role={role} isError={isError}>{form}</PlatformProfile>;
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
      {form}
    </section>
  );
}
