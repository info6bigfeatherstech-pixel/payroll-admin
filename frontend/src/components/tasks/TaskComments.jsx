import { useState } from "react";
import { action, field } from "../DirectoryDialog";
import { useAddTaskCommentMutation } from "../../services/taskApi";
import { Stamp } from "./TaskActivity";

export default function TaskComments({ task, access, busy, run }) {
  const [post] = useAddTaskCommentMutation();
  const [body, setBody] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (access.comment && body.trim() && await run(post, { body }, "Comment posted.")) setBody("");
  }
  return <>
    {access.comment && <form onSubmit={submit} className="space-y-2">
      <label>Write a comment
        <textarea className={field} rows={3} maxLength={2000} required disabled={busy} value={body} onChange={e => setBody(e.target.value)} />
      </label>
      <div className="flex items-center justify-between text-xs">
        {body.length}/2000
        <button className={action} disabled={busy || !body.trim()}>Post comment</button>
      </div>
    </form>}
    {!task.comments.length && <p>No comments yet.</p>}
    {task.comments.map(row => <article key={row.id} className="space-y-2 rounded-xl bg-[var(--color-surface-secondary)] p-4">
      <Stamp record={row} />
      <p className="whitespace-pre-wrap">{row.body}</p>
    </article>)}
  </>;
}
