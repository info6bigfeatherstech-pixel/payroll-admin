import WorkspacePicker from "../components/WorkspacePicker";
import PageHeader from "../components/PageHeader";
import { resetUserPassword, readStatus, listAll, listPage, refreshSession, teamRequest } from "../services/team";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import DirectoryDialog, { FormSection, field as input, FormActions, PasswordFields } from "../components/DirectoryDialog";
import { Plus, RefreshCw, UserRound, ShieldCheck } from "lucide-react";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useWorkspace } from "../context/WorkspaceContext";

const panel = "workspace-panel";
const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold";
const primary = button + " bg-[var(--color-primary)] text-[var(--color-accent)]";

function normalizeUser(row) {
  return { ...row, roleId: row.role?.id };
}

export default function Access() {
  const { role } = useWorkspace();
  return <Directory key={role} canManage={hasPermission(role, PERMISSIONS.ACCESS_MANAGE)} />;
}

function Directory({ canManage }) {
  const dispatch = useDispatch();
  const [resetUser, setResetUser] = useState(null);
  const [notice, setNotice] = useState("");
  const { user } = useWorkspace();
  const [directory, setDirectory] = useState({ roles: [], users: [] });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [revision, reload] = useState(0);
  const [tab, setTab] = useState(canManage ? "Users" : "Roles");
  const [editing, setEditing] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const users = tab === "Users";
  const collection = users ? "users" : "roles";
  const label = users ? "user" : "role";
  const tabs = canManage ? ["Users", "Roles", "Session", "API status"] : ["Roles", "Session"];

  const [page, setPage] = useState(1);
  const [linked, setLinked] = useState("");
  const [meta, setMeta] = useState({});
  useEffect(() => {
    if (tab !== "Users" && tab !== "Roles") return;
    let active = true;
    listPage(collection, page, linked)
      .then(({ data, meta }) => {
        if (!active) return;
        setMeta(meta);
        setDirectory(users ? { users: data.map(normalizeUser), roles: [] } : { roles: data, users: [] });
      })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [collection, page, revision, tab, users, linked]);

  function changePage(next) {
    setError("");
    setBusy(true);
    setPage(next);
  }

  async function run(work) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      const employeeConflict = users && err.status === 409 && err.message.includes("belongs to employee");
      setError(employeeConflict
        ? err.message.replace(/Create the login with POST .+$/, "Open Employees and create the login from that employee's record.")
        : err.message);
    } finally {
      setBusy(false);
    }
  }

  function edit(row) {
    run(async () => {
      if (users) {
        const roles = await listAll("roles");
        setDirectory(current => ({ ...current, roles }));
      }
      if (!row.id) return setEditing({});
      const { data } = await teamRequest("/" + collection + "/" + row.id);
      setEditing(users ? normalizeUser(data) : data);
    });
  }

  function save(record, toggle = false) {
    run(async () => {
      const path = "/" + collection + (record.id ? "/" + record.id : "");
      const method = !record.id ? "POST" : toggle && record.isActive ? "DELETE" : "PATCH";
      const fields = !users ? ["name", "code", "description"]
        : record.employee ? ["roleId"] : ["firstName", "lastName", "email", "roleId", "password"];
      const body = toggle ? (record.isActive ? undefined : { isActive: true })
        : Object.fromEntries(fields.map(key => [key, record[key]]));
      await teamRequest(path, method, body);
      dispatch(api.util.invalidateTags(["TeamEmployee", "DirectoryUsers", "DirectoryRoles"]));
      setEditing(null);
      if (!record.id) setPage(1);
      reload(value => value + 1);
      if (users && user.id === record.id) await refreshSession();
    });
  }

  return (
    <div className="space-y-4 text-sm text-[var(--color-text-primary)]">
      <PageHeader section="Administration" icon={ShieldCheck} title="Users &amp; Roles"
        description={"Signed in as " + user.email} />
      <WorkspacePicker label="Access management" items={tabs} active={tabs.indexOf(tab)} disabled={busy}
        onChange={index => {
          const item = tabs[index];
          setError("");
          setNotice("");
          if (tab !== item) {
            setBusy(item === "Users" || item === "Roles");
            setPage(1);
            setMeta({});
            setDirectory({ users: [], roles: [] });
            setTab(item);
          }
          setEditing(null);
        }} />


      {notice && <p role="status">{notice}</p>}
      {resetUser && <ResetPassword row={resetUser} close={() => setResetUser(null)} done={() => {
        setNotice("Temporary password set for " + resetUser.email + ". Existing sessions ended.");
        setResetUser(null);
        dispatch(api.util.invalidateTags(["TeamEmployee", "DirectoryUsers"]));
        reload(value => value + 1);
      }}/>}
      {error && !editing && <div role="alert" className={panel}>{error}
        <button className={button} onClick={() => { setError(""); setBusy(true); reload(value => value + 1); }}>Reload list</button>
      </div>}
      {busy && <p role="status">Loading…</p>}
      <fieldset disabled={busy} className="min-w-0">
      {tab === "API status" ? <ServiceStatus /> : tab === "Session" ? (
        <section className={panel}>
          <h2 className="text-lg font-semibold">Session refresh</h2>
          <p className="my-3" aria-live="polite">
            {lastRefresh ? "Last manual refresh at " + lastRefresh : "Session active."}
          </p>
          <button className={primary} onClick={() => run(async () => {
            await refreshSession();
            setLastRefresh(new Date().toLocaleTimeString());
          })}>
            <RefreshCw size={16} /> Refresh session
          </button>
        </section>
      ) : editing ? (
        <EntryForm busy={busy} serverError={error} users={users} record={editing} directory={directory} save={save} cancel={() => { setEditing(null); setError(""); }} />
      ) : (
        <section className={panel}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="directory-title"><ShieldCheck />{tab}{meta.total != null && " (" + meta.total + ")"}</h2>
            <div className="flex flex-wrap items-center gap-3">
              {users && <select aria-label="Filter by employee link" value={linked}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2 text-sm focus:border-[var(--color-accent-dark)]"
                onChange={event => {
                  setLinked(event.target.value);
                  setNotice("");
                  setMeta({});
                  setDirectory({ users: [], roles: [] });
                  changePage(1);
                }}>
                <option value="">All Users</option>
                <option value="true">Linked</option>
                <option value="false">Standalone</option>
              </select>}
              {canManage && <button className={primary} onClick={() => edit({})}><Plus size={16} /> Add {label}</button>}
            </div>
          </div>
          {users && !busy && !error && meta.total === 0 && (
            <p role="status" className="border-t border-[var(--color-border)] py-6 text-center text-[var(--color-text-muted)]">
              {linked === "true" ? "No linked users found." : linked === "false" ? "No standalone users found." : "No users found."}
            </p>
          )}
          {directory[collection].map(row => {
            const role = row.role;
            return (
              <div key={row.id} className="flex flex-wrap items-center gap-3 directory-entry">
                <div className="min-w-0 flex-1 basis-48 break-words">
                  <strong>{users ? row.firstName + " " + row.lastName : row.name}</strong>
                  <p className="text-[var(--color-text-secondary)]">{users ? row.email : row.description || (row.isSystem ? "System role" : "Custom role")}</p>
                </div>
                {users && <span className={"rounded-full px-3 py-1 text-xs font-semibold " +
                  (row.employee ? "bg-[var(--color-success-bg)] text-[var(--color-success)]" : "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]")}>
                  {row.employee ? "Linked" : row.employee === null ? "Standalone" : "Link status unavailable"}
                </span>}
                <span className="break-all">{users ? role?.name : row.code}</span>
                <span className="directory-status" data-active={row.isActive}>{row.isActive ? "Active" : "Inactive"}</span>
                {canManage && <button className={button} onClick={() => edit(row)}>Edit</button>}
                {canManage && users && row.isActive && row.id !== user.id &&
                  <button className={button} onClick={() => { setNotice(""); setResetUser(row); }}>Reset password</button>}
                {canManage && !row.isSystem && row.id !== user.id && (
                  !row.isActive && row.employee?.isActive === false ?
                    <span className="text-xs text-[var(--color-warning)]">Reactivate the employee in Employees first.</span> :
                  <button className={button} onClick={() => save(row, true)}>
                    {row.isActive ? "Deactivate" : "Activate"}
                  </button>
                )}
              </div>
            );
          })}
          {meta.totalPages > 1 && (
            <nav aria-label="Directory pages" className="flex flex-wrap gap-2 items-center justify-between border-t border-[var(--color-border)] pt-4">
              <button className={button + " disabled:opacity-40"} disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button>
              <span>Page {page} of {meta.totalPages}</span>
              <button className={button + " disabled:opacity-40"} disabled={page >= meta.totalPages} onClick={() => changePage(page + 1)}>Next</button>
            </nav>
          )}
        </section>
      )}
      </fieldset>
    </div>
  );
}

function ResetPassword({ row, close, done }) {
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const values = new FormData(event.currentTarget);
    const temporaryPassword = values.get("password");
    if (temporaryPassword !== values.get("confirm")) return setFailure("Passwords do not match.");
    setSaving(true);
    try {
      await resetUserPassword(row.id, temporaryPassword);
      done();
    } catch (err) {
      setFailure(err.message);
      setSaving(false);
    }
  }
  return <DirectoryDialog title="Reset password" busy={saving} onClose={close}>
    <p className="break-words border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-3 text-xs leading-5 sm:px-6">This will end all sessions for {row.email}. They must change the temporary password at sign-in.</p>
    <form onSubmit={submit}>
      <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
        <FormSection title="Temporary credentials" icon={ShieldCheck}><PasswordFields/></FormSection>
        {failure && <p role="alert">{failure}</p>}
      </fieldset>
      <FormActions busy={saving} onClose={close}>{saving ? "Resetting..." : "Reset Password"}</FormActions>
    </form>
  </DirectoryDialog>;
}

function EntryForm({ busy, serverError, users, record, directory, save, cancel }) {
  const [error, setError] = useState("");
  const linked = users && Boolean(record.employee);
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = key => data.get(key).trim();
    if (users) {
      if (linked) return save({ ...record, roleId: value("roleId") });
      const email = value("email").toLowerCase();
      const firstName = value("firstName");
      const lastName = value("lastName");
      if (firstName.length < 2 || lastName.length < 2) return setError("Enter at least two characters for each name.");
      if (directory.users.some(user => user.id !== record.id && user.email === email)) return setError("Email already in use.");
      save({ ...record, firstName, lastName, email, roleId: value("roleId"), password: data.get("password") ?? undefined });
    } else {
      const name = value("name");
      const code = value("code").toUpperCase();
      if (name.length < 2) return setError("Enter at least two characters for the role name.");
      if (!/^[A-Z][A-Z0-9_]{1,49}$/.test(code)) return setError("Use 2-50 letters, digits or underscores, starting with a letter.");
      if (directory.roles.some(role => role.id !== record.id && role.code === code)) return setError("Role code already in use.");
      save({ ...record, name, code, description: value("description") });
    }
  }

  return (
    <DirectoryDialog section="Users & Roles" icon={users ? UserRound : ShieldCheck}
      title={(record.id ? "Edit " : "Add ") + (users ? "User" : "Role")} busy={busy} onClose={cancel}>
      <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      <FormSection title={users ? "User details" : "Role details"} icon={users ? UserRound : ShieldCheck}>
      {users ? <>
        {linked && <div className="col-span-full flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-secondary)] p-3 text-xs">
          <p className="min-w-0 flex-1 basis-52">Name and email are managed on employee record <strong>{record.employee.employeeCode}</strong>.</p>
          {!busy && <Link className="font-semibold text-[var(--color-accent-dark)] underline"
            to={"/employees?edit=" + encodeURIComponent(record.employee.id)}>Edit Employee</Link>}
        </div>}
        <label>First name<input className={input} required={!linked} readOnly={linked} name="firstName" maxLength={80} defaultValue={record.firstName} /></label>
        <label>Last name<input className={input} required={!linked} readOnly={linked} name="lastName" maxLength={80} defaultValue={record.lastName} /></label>
        <label className="col-span-full">Email<input placeholder="name@company.com" className={input} required={!linked} readOnly={linked} type="email" maxLength={160} name="email" defaultValue={record.email} /></label>
        {!record.id && <label>Initial password<input className={input} required name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} />
          <small>Use uppercase, lowercase and a number.</small></label>}
        <label>Role<select className={input} required name="roleId" defaultValue={record.roleId || ""}>
          <option value="">Select a role</option>
          {directory.roles.filter(role => role.isActive || role.id === record.roleId).map(role =>
            <option key={role.id} value={role.id}>{role.name}{role.isActive ? "" : " (inactive)"}</option>)}
        </select></label>
      </> : <>
        <label>Role name<input className={input} required name="name" maxLength={80} defaultValue={record.name} /></label>
        <label>Code<input className={input} required name="code" maxLength={50} readOnly={record.isSystem} defaultValue={record.code} /></label>
        <label className="sm:col-span-2">Description<textarea className={input} name="description" maxLength={255} defaultValue={record.description} /></label>
      </>}
      </FormSection>
      {(error || serverError) && <p role="alert">{error || serverError}</p>}
      </fieldset>
      <FormActions busy={busy} onClose={cancel}>{busy ? "Saving..." : "Save Changes"}</FormActions>
      </form>
    </DirectoryDialog>
  );
}

function ServiceStatus() {
  const [checks, setChecks] = useState([]);
  const [busy, setBusy] = useState(false);
  async function check() {
    setBusy(true);
    const paths = ["health", "ready", "employees", "organization", "documents", "shifts",
      "devices", "punches", "attendance", "corrections", "leaves", "months", "holidays", "payroll", "tasks",
      "dashboard", "reports", "settings", "notifications", "audit", "realtime"];
    setChecks(paths.map(name => [name, "Checking…"]));
    const results = await Promise.all(paths.map(async name => {
      try {
        return [name, await readStatus(name)];
      } catch (err) {
        return [name, err.message, true];
      }
    }));
    setChecks(results);
    setBusy(false);
  }
  return (
    <section className={panel}>
      <button className={primary} disabled={busy} onClick={check}>{busy ? "Checking…" : "Check API status"}</button>
      {checks.map(([name, status, failed]) => (
        <div key={name} className="mt-3 flex flex-wrap justify-between gap-3 border-t border-[var(--color-border)] pt-3">
          {name === "months" || name === "holidays" ? <div>
            <strong>{name === "months" ? "Month Closing" : "Holiday Management"}</strong>
            <code className="block text-xs text-[var(--color-text-muted)]">GET /{name}/status</code>
          </div> : <strong className="capitalize">{name}</strong>}
          <span role={failed ? "alert" : "status"} className={failed ? "text-red-600" : undefined}>
            {status}
          </span>
        </div>
      ))}
    </section>
  );
}
