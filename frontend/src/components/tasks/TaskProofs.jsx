import { useState } from "react";
import DirectoryDialog, { action, field, FormActions } from "../DirectoryDialog";
import { useAddTaskProofMutation, useDeleteTaskProofMutation } from "../../services/taskApi";
import { safeProof } from "../../services/taskCollaboration";
import { Stamp } from "./TaskActivity";

export default function TaskProofs({ task, access, busy, run }) {
  const [add] = useAddTaskProofMutation();
  const [remove] = useDeleteTaskProofMutation();
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [selected, setSelected] = useState(null);
  const valid = safeProof(url.trim());
  async function submit(event) {
    event.preventDefault();
    if (access.proof && valid && await run(add, { url, label }, "Proof added.")) {
      setLabel("");
      setUrl("");
    }
  }
  async function confirm() {
    if (access.remove(selected)) await run(remove, { proofId: selected.id }, "Proof deleted.");
    setSelected(null);
  }
  return <>
    {access.proof ? <form onSubmit={submit} className="space-y-3">
      <label className="block">Proof label (optional)
        <input className={field} disabled={busy} maxLength={160} value={label} onChange={e => setLabel(e.target.value)} />
      </label>
      <label className="block">Proof URL
        <input className={field} type="url" placeholder="https://…" required maxLength={1000} value={url}
          disabled={busy} onChange={e => setUrl(e.target.value)} />
      </label>
      {url && !valid && <p role="alert">Enter an HTTP or HTTPS link without credentials.</p>}
      <button className={action} disabled={busy || !valid}>Add proof</button>
    </form> : access.checklist && <p>Proofs can be added when the task or your assignment is in progress, blocked or done.</p>}
    {!task.proofs.length && <p>No proof links yet.</p>}
    {task.proofs.map(row => <article key={row.id} className="space-y-2 rounded-xl border border-[var(--color-border)] p-4">
      {row.label && <h4 className="font-semibold">{row.label}</h4>}
      {safeProof(row.url) ? <a className="block break-all underline" href={row.url} target="_blank" rel="noopener noreferrer">{row.url}</a>
        : <p>Invalid link</p>}
      <Stamp record={row} />
      {access.remove(row) && <button className="danger-action" disabled={busy} onClick={() => setSelected(row)}>Delete proof</button>}
    </article>)}
    {selected && <DirectoryDialog title="Delete proof?" section="Tasks" busy={busy} onClose={() => setSelected(null)}>
      <p className="break-all p-5">Remove {selected.label || selected.url} from this task?</p>
      <FormActions danger busy={busy} onConfirm={confirm} onClose={() => setSelected(null)}>Confirm deletion</FormActions>
    </DirectoryDialog>}
  </>;
}
