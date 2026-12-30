import { useRef, useState } from "react";
import { login as signIn } from "../services/team";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react";
import { loginCredentials } from "./loginCredentials";

const pages = {
  login: ["Welcome back", "Log in to your PayFlow workspace.", "Log in"],
  forgot: ["Forgot password?", "Contact your administrator to reset your password."],
};

const linkStyle = "font-semibold text-[var(--color-text-primary)] hover:underline underline-offset-4";

function Field({ label, icon: Icon, type = "text", ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="min-w-0">
      <label htmlFor={props.name} className="mb-2 block text-sm font-semibold text-[var(--color-text-secondary)]">
        {label} <span aria-hidden="true" className="text-[var(--color-danger)]">*</span>
      </label>
      <div className="auth-field flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-4 transition focus-within:border-[var(--color-accent-dark)] focus-within:ring-4 focus-within:ring-[var(--color-accent)]/15">
        <Icon size={17} aria-hidden="true" className="shrink-0 text-[var(--color-text-secondary)]" />
        <input {...props} id={props.name} type={visible ? "text" : type} required
          className="min-w-0 flex-1 bg-transparent py-3 outline-none placeholder:text-[var(--color-text-muted)]" />
        {type === "password" && (
          <button type="button" aria-label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
            className="py-2 text-[var(--color-text-secondary)]" onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AuthPage({ mode }) {
  const [title, subtitle, action] = pages[mode];
  const login = mode === "login";
  const [companyLogin, setCompanyLogin] = useState(true);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (!login || submitting.current) return;
    const fields = event.currentTarget.elements;
    try {
      const credentials = loginCredentials(fields, companyLogin);
      submitting.current = true;
      setNotice("");
      setBusy(true);
      await signIn(credentials);
    } catch (error) {
      submitting.current = false;
      setNotice(error instanceof TypeError || error instanceof SyntaxError
        ? "The login service is unavailable. Please try again."
        : error.message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 sm:gap-7 bg-gradient-to-br from-[var(--color-workspace)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] px-3 py-5 sm:px-4 sm:py-10 text-sm text-[var(--color-text-primary)]">
      <section className="form-shell w-full max-w-lg overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">
        <header className="flex items-center gap-3 bg-[var(--color-primary)] px-4 py-5 sm:px-6">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]">
            <BriefcaseBusiness size={21} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">PayFlow</p>
            <h1 className="text-lg font-bold text-white">{title}</h1>
            <p className="mt-1 text-xs text-white/65">{subtitle}</p>
          </div>
          {!login && <Link to="/login" aria-label="Close and return to login"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white">
            <X size={18} />
          </Link>}
        </header>
        <form onSubmit={submit} onInput={() => setNotice("")}>
          <div className="space-y-5 px-6 py-6 sm:px-8">
            {login && (
              <div role="group" aria-label="Login type" className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--color-surface-secondary)] p-1">
                {[true, false].map(company => {
                  const label = company ? "Company Login" : "Platform Admin Login";
                  const selected = companyLogin === company;
                  return (
                    <button key={label} type="button" disabled={busy} aria-pressed={selected}
                      onClick={() => {
                        setCompanyLogin(company);
                        setNotice("");
                      }}
                      className={`rounded-lg px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${selected
                        ? "bg-[var(--color-primary)] text-[var(--color-accent)]"
                        : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
            {login && companyLogin && (
              <Field disabled={busy} label="Company Code" name="companyCode" icon={Building2}
                placeholder="Enter company code" autoComplete="off" autoCapitalize="characters" spellCheck={false}
                onBlur={event => {
                  event.currentTarget.value = event.currentTarget.value.trim().toUpperCase();
                }} />
            )}
            <Field disabled={!login || busy} label={login ? "Email Address" : "Work Email"} name="email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" />
            {login && (
              <Field disabled={busy} label="Password" name="password" type="password" icon={LockKeyhole} placeholder="Enter password"
                autoComplete="current-password" maxLength={72} />
            )}
            {login && <div className="text-right text-xs"><Link className={linkStyle} to="/forgot-password">Forgot password?</Link></div>}
            {notice && <p role="alert" className="rounded-xl bg-[var(--color-accent-light)] p-3">{notice}</p>}
            {!login && <p>Reset emails are currently unavailable.</p>}
          </div>
          <footer className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
            {!login && (
              <Link to="/login"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)]">
                <ArrowLeft size={16} /> Back to login
              </Link>
            )}
            {login && <button disabled={busy} type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 py-2.5 font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-primary-hover)]">
              {busy ? "Signing in…" : action} <ArrowRight size={17} />
            </button>}
          </footer>
        </form>
      </section>
    </main>
  );
}
