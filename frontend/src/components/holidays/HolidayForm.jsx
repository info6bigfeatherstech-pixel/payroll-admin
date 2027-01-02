import { useState } from "react";
import { CalendarDays } from "lucide-react";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";
import { useMonthGuard } from "../attendance/useMonthGuard";
import { holidayError, validDate } from "../../services/holidayApi";

export default function HolidayForm({ initial, deleting, onClose, onSave, busy }) {
  const [row, setRow] = useState({
    name: initial?.name ?? "", date: initial?.date ?? "", description: initial?.description ?? "",
  });
  const [error, setError] = useState("");
  const current = useMonthGuard(validDate(row.date) ? row.date : "");
  const moved = initial && initial.date.slice(0, 7) !== row.date.slice(0, 7);
  const original = useMonthGuard(moved ? initial.date : "");
  const guards = moved ? [original, current] : [current];
  const blocked = guards.some(g => g.blocked);

  function input(key) {
    return { className: field, value: row[key], onChange: event => {
      setRow({ ...row, [key]: event.target.value });
      setError("");
    } };
  }
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const message = !deleting && holidayError(row);
    if (message) return setError(message);
    if (blocked) return;
    setError("");
    try {
      await onSave({ date: row.date, name: row.name.trim().replace(/\s+/g, " "), description: row.description.trim() || null });
    } catch (failure) {
      const months = failure.details?.months;
      if (failure.status === 409 && Array.isArray(months) && months.length) {
        const guard = moved && months.includes(initial.date.slice(0, 7)) ? original : current;
        guard.conflict(failure);
      }
      setError(failure.message);
    }
  }
  const title = deleting ? "Delete Holiday" : initial ? "Edit Holiday" : "Add Holiday";
  return <DirectoryDialog wide={!deleting} title={title} section="Company-wide holiday" icon={CalendarDays} onClose={onClose} busy={busy}>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="grid gap-5 p-5 text-sm font-semibold sm:p-6 sm:grid-cols-2">
        {deleting ? <p className="col-span-full break-words rounded-xl bg-red-50 p-4 leading-6 text-red-900">Delete {row.name} on {row.date} for everyone? Attendance and leave may change.</p> : <>
          <label className="min-w-0">Holiday Name<input {...input("name")} placeholder="Enter holiday name" required minLength={2} maxLength={120} /></label>
          <label className="min-w-0">Holiday Date<input {...input("date")} required type="date" min="2000-01-01" max="2100-12-31" /></label>
          <label className="col-span-full">Description <span className="font-normal text-[var(--color-text-secondary)]">(optional)</span><textarea placeholder="Add a note for employees" {...input("description")} rows={3} maxLength={500} /><span className="mt-1 block text-right text-xs font-normal tabular-nums text-[var(--color-text-secondary)]">{row.description.length} / 500</span></label>
        </>}
        {guards.map((guard, index) => guard.message && <p key={index} className="col-span-full" role="status">
          {guard.message} {guard.retry && !guard.loading && <button type="button" className="underline"
            onClick={() => { setError(""); guard.retry(); }}>Retry</button>}
        </p>)}
        {error && <p className="col-span-full rounded-xl bg-red-50 p-3 text-red-800" role="alert">{error}</p>}
      </fieldset>
      <FormActions danger={deleting} busy={busy} disabled={blocked} onClose={onClose}>{deleting ? title : "Save Holiday"}</FormActions>
    </form>
  </DirectoryDialog>;
}
