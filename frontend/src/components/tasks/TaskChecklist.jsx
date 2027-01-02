import { useState } from "react";
import { action, field } from "../DirectoryDialog";
import { useAddChecklistItemMutation, useUpdateChecklistItemMutation } from "../../services/taskApi";
import { Stamp } from "./TaskActivity";

export default function TaskChecklist({ task, access, busy, run }) {
  const [add] = useAddChecklistItemMutation();
  const [update] = useUpdateChecklistItemMutation();
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(null);
  const items = task.checklistItems;
  const done = items.filter(item => item.isDone).length;
  const percent = items.length ? Math.round(done * 100 / items.length) : 0;
  function reset() {
    setEditing(null);
    setDraft("");
  }
  async function submit(event) {
    event.preventDefault();
    if (!access.checklist || !draft.trim()) return;
    const saved = await run(editing ? update : add, { title: draft, itemId: editing }, editing ? "Item saved." : "Item added.");
    if (saved) reset();
  }
  return <>
    <h4 className="font-semibold">Task checklist · {done} of {items.length} completed · {percent}%</h4>
    <progress className="h-2 w-full accent-[var(--color-accent-dark)]" aria-label="Checklist completion" value={percent} max="100" />
    {access.checklist && <form className="space-y-2" onSubmit={submit}>
      <label>{editing ? "Edit checklist item" : "New checklist item"}
        <input className={field} required maxLength={200} disabled={busy} value={draft} onChange={e => setDraft(e.target.value)} />
      </label>
      <div className="flex gap-3">
        <button disabled={busy || !draft.trim()} className={action}>{editing ? "Save item" : "Add item"}</button>
        {editing && <button type="button" disabled={busy} onClick={reset}>Cancel</button>}
      </div>
    </form>}
    {!items.length && <p>No checklist items yet.</p>}
    {items.map(item => <div key={item.id} className="flex items-start gap-3 border-t border-[var(--color-border)] pt-3">
      <div className="min-w-0 flex-1">
        <label className={item.isDone ? "line-through opacity-70" : ""}>
          <input type="checkbox" className="mr-2" checked={item.isDone} disabled={busy || !access.checklist}
            onChange={e => run(update, { itemId: item.id, isDone: e.target.checked }, "Checklist updated.")} />
          {item.title}
        </label>
        <Stamp record={item} />
        {item.updatedAt !== item.createdAt && <Stamp record={{ createdAt: item.updatedAt }} prefix="Updated" />}
      </div>
      {access.checklist && <button disabled={busy || !!editing || !!draft} className="text-xs font-semibold disabled:opacity-50"
        onClick={() => { setEditing(item.id); setDraft(item.title); }}>Edit</button>}
    </div>)}
  </>;
}
