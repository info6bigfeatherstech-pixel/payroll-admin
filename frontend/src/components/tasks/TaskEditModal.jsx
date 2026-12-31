import { FormActions, field } from "../DirectoryDialog";
import { priorities } from "../../services/taskFields";

export default function TaskEditModal({ task, busy, onClose, onSave }) {
  function submit(event) {
    event.preventDefault();
    const body = {};
    for (const [key, value] of new FormData(event.currentTarget)) {
      const next = value.trim() || null;
      if (next !== task[key]) body[key] = next;
    }
    if (Object.keys(body).length) onSave(body);
    else onClose();
  }
  return <form onSubmit={submit}>
    <fieldset disabled={busy} className="grid gap-4 p-5 sm:grid-cols-2">
      <label className="sm:col-span-2">Title<input className={field} name="title" required minLength={2} maxLength={160} defaultValue={task.title} /></label>
      <label className="sm:col-span-2">Description<textarea className={field} name="description" maxLength={4000} defaultValue={task.description || ""} /></label>
      <label className="sm:col-span-2">Priority<select className={field} name="priority" defaultValue={task.priority}>
        {Object.entries(priorities).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>Start date<input className={field} type="date" name="startDate" defaultValue={task.startDate || ""} /></label>
      <label>Due date<input className={field} type="date" name="dueDate" defaultValue={task.dueDate || ""} /></label>
    </fieldset>
    <FormActions busy={busy} onClose={onClose}>{busy ? "Saving…" : "Save changes"}</FormActions>
  </form>;
}