import { useRef, useState } from "react";
import { action, field } from "../DirectoryDialog";
import { projectError } from "../projects/projectRules";
import { progressIssue, progressStatuses, statuses } from "../../services/taskFields";
import { submitOnce } from "./taskRules";

export default function ProgressForm({ mine, id, save, busy, onSaved }) {
  const lock = useRef(false);
  const [status, setStatus] = useState(mine.status);
  const [percent, setPercent] = useState(String(mine.progressPercent));
  const [error, setError] = useState("");
  const issue = progressIssue(status, percent);

  function changeStatus(next) {
    setError("");
    setStatus(next);
    if (next === "DONE") setPercent("100");
    if (next === "TODO") setPercent("0");
    if (next === "IN_PROGRESS" && Number(percent) === 100) setPercent("");
  }

  function changePercent(value) {
    setError("");
    setPercent(value);
    if (status === "BLOCKED" || progressIssue(status, value)) return;
    if (Number(value) === 100) setStatus("DONE");
    else if (status === "DONE" || Number(value) > 0) setStatus("IN_PROGRESS");
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || issue) return;
    const failure = await submitOnce(lock, () => save({ id, status, progressPercent: Number(percent) }), onSaved);
    if (failure) setError(projectError(failure));
  }

  return <form onSubmit={submit} noValidate className="space-y-3 rounded-xl border border-[var(--color-border)] p-4">
    <h4 className="font-semibold">My progress · {mine.employee.fullName}</h4>
    <fieldset disabled={busy} className="grid items-end gap-3 sm:grid-cols-2">
      <label>Status<select className={field} value={status} onChange={e => changeStatus(e.target.value)}>
        {progressStatuses.map(key => <option key={key} value={key}>{statuses[key]}</option>)}
      </select></label>
      <label>Progress (%)<input className={field} type="number" min="0" max="100" step="1" required
        value={percent} onChange={e => changePercent(e.target.value)} /></label>
    </fieldset>
    {(issue || error) && <p role="alert" className="text-[var(--color-danger)]">{issue || error}</p>}
    <button className={action} disabled={busy || !!issue || (status === mine.status && Number(percent) === mine.progressPercent)}>
      {busy ? "Saving…" : "Save progress"}
    </button>
  </form>;
}
