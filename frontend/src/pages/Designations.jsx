import { BriefcaseBusiness } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { useSearch, useRecordsQuery, useRecordQuery, saveRecord } from "../services/workforce";
import DirectoryDialog, { field, action, FormActions } from "../components/DirectoryDialog";

function Editor({ row, close, done }) {
  const dispatch = useDispatch();
  const { data, error } = useRecordQuery({ type: "Designation", id: row.id }, { skip: !row.id });
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const body = {
      name: values.get("name").trim(),
      code: values.get("code").trim().toUpperCase(),
      description: values.get("description").trim() || null,
    };
    if (data && !data.isActive && values.has("activate")) body.isActive = true;
    setBusy(true);
    try {
      await saveRecord(dispatch, "Designation", row.id, body);
      done();
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }
  return <DirectoryDialog section="Organization" icon={BriefcaseBusiness} title={row.id ? "Edit Designation" : "Add Designation"} busy={busy} onClose={close}>
    {row.id && !data ? <p className="dialog-content" role="status">{error?.message || "Loading designation…"}</p> :
      <form onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4">
          <label>Name<input required name="name" minLength={2} maxLength={80} defaultValue={data?.name} className={field}/></label>
          <label>Code<input required name="code" pattern="[a-zA-Z][a-zA-Z0-9_]{1,49}" title="Start with a letter. Use 2–50 letters, digits or underscores." defaultValue={data?.code} className={field}/></label>
          <label>Description<textarea name="description" maxLength={255} defaultValue={data?.description} className={field}/></label>
          {data && !data.isActive && <label><input type="checkbox" name="activate"/> Reactivate designation</label>}
          {failure && <p role="alert">{failure}</p>}
        </fieldset>
        <FormActions onClose={close} busy={busy}>{busy ? "Saving..." : row.id ? "Save Changes" : "Add Designation"}</FormActions>
      </form>}
  </DirectoryDialog>;
}

export default function Designations() {
  const { role } = useWorkspace();
  const canWrite = hasPermission(role, PERMISSIONS.EMPLOYEES_EDIT);
  const dispatch = useDispatch();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const term = useSearch(search);
  const { currentData, error, isFetching, refetch } = useRecordsQuery({
    type: "Designation", page, pageSize: 20, ...(term && { search: term }),
  });
  async function deactivate() {
    setBusy(true);
    try {
      await saveRecord(dispatch, "Designation", target.id, undefined, "deactivate");
      setTarget(null);
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  }
  return <section className="rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm sm:p-6 text-[var(--color-text-primary)]">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold">Designations ({currentData?.meta.total ?? 0})</h1>
      {canWrite && <button className={action} onClick={() => setEditing({})}>Add designation</button>}
    </header>
    <input className={field + " my-5"} type="search" maxLength={80} aria-label="Search designations"
      placeholder="Search designations" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}/>
    {error && <p role="alert">{error.message} <button onClick={refetch}>Retry</button></p>}
    {isFetching && <p role="status">Loading designations…</p>}
    {currentData?.data.length === 0 && <p>No designations found.</p>}
    {currentData?.data.map(row => <div key={row.id} className="flex flex-wrap items-center gap-4 border-t border-[var(--color-border)] py-4">
      <div className="min-w-0 flex-1 basis-52 break-words">
        <strong>{row.name}</strong> · {row.code}
        <p className="text-[var(--color-text-secondary)]">{row.description}</p>
      </div>
      <span>{row.isActive ? "Active" : "Inactive"}</span>
      {canWrite && <button className={action} onClick={() => setEditing(row)}>Edit</button>}
      {canWrite && row.isActive && <button className="text-[var(--color-danger)]" onClick={() => { setFailure(""); setTarget(row); }}>Deactivate</button>}
    </div>)}
    {(page > 1 || currentData?.meta.totalPages > 1) && <nav className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <button disabled={page === 1 || isFetching} onClick={() => setPage(page - 1)}>Previous</button>
      Page {page}
      <button disabled={!currentData || page >= currentData.meta.totalPages || isFetching} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
    {editing && <Editor row={editing} close={() => setEditing(null)} done={() => {
      if (!editing.id) { setSearch(""); setPage(1); }
      setEditing(null);
    }}/>}
    {target && <DirectoryDialog section="Organization" icon={BriefcaseBusiness} title="Deactivate designation" busy={busy} onClose={() => setTarget(null)}>
      <div className="dialog-content"><p>Deactivate {target.name}? It will no longer be available for new assignments.</p>
      {failure && <p role="alert">{failure}</p>}
      </div>
      <FormActions busy={busy} onClose={() => setTarget(null)} onConfirm={deactivate}>Deactivate</FormActions>
    </DirectoryDialog>}
  </section>;
}
