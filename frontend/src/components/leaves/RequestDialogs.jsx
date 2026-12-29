import { useState } from "react";
import { CalendarDays } from "lucide-react";
import DirectoryDialog, { action, field, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { directReports } from "../../services/directReports";
import { hasPermission, PERMISSIONS, ROLES } from "../../auth/permissions";
import {
  useCreateLeaveRequestMutation, useLeaveRequestQuery, useApproveLeaveMutation,
  useRejectLeaveMutation, useCancelLeaveMutation,
} from "../../services/leaveApi";

const dialog = { section: "Leave Management", icon: CalendarDays };
const stamp = date => new Date(date).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST";

export function ApplyLeave({ personal = false, employees, types, onClose, onSaved }) {
  const [create, { isLoading }] = useCreateLeaveRequestMutation();
  const [typeId, setTypeId] = useState("");
  const [part, setPart] = useState("FULL");
  const [from, setFrom] = useState("");
  const [error, setError] = useState("");
  const active = types.filter(t => t.isActive);
  const half = part !== "FULL";
  async function submit(event) {
    event.preventDefault();
    if (isLoading) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (half) values.to = from;
    if (values.reason.trim().length < 5) return setError("Enter at least 5 characters for the reason.");
    if (values.to.slice(0, 4) !== from.slice(0, 4)) return setError("Submit separate requests for each calendar year.");
    if (Date.parse(values.to) - Date.parse(from) > 30 * 86400000) return setError("Select up to 31 calendar days.");
    setError("");
    try {
      const result = await create({ ...values, own: personal }).unwrap();
      onSaved("Request submitted for review (" + result.days + " days).", result);
    } catch (err) {
      setError(err.message);
    }
  }
  return <DirectoryDialog {...dialog} title="Apply leave" busy={isLoading} onClose={onClose}>
    <form onSubmit={submit}>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
        {!personal && <label className="col-span-full">Employee<select required name="employeeId" className={field}>
          <option value="">{employees.length ? "Select employee" : "No active employees"}</option>
          {employees.map(e => <option value={e.id} key={e.id}>{e.fullName} ({e.employeeCode})</option>)}</select></label>}
        <label>Leave type<select required name="leaveTypeId" className={field} value={typeId}
          onChange={e => { setTypeId(e.target.value); setPart("FULL"); }}>
          <option value="">{active.length ? "Select type" : "No active types"}</option>
          {active.map(t => <option value={t.id} key={t.id}>{t.name} ({t.isPaid ? "Paid" : "Unpaid"})</option>)}</select></label>
        <label>Duration<select name="dayPart" className={field} value={part} onChange={e => setPart(e.target.value)}>
          <option value="FULL">Full day</option>
          {active.find(t => t.id === typeId)?.allowHalfDay && <>
            <option value="FIRST_HALF">First half</option><option value="SECOND_HALF">Second half</option>
          </>}</select></label>
        <label>From<input className={field} type="date" name="from" required value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label>To{half ? <input className={field} type="date" value={from} disabled />
          : <input className={field} type="date" name="to" min={from} required />}</label>
        <label className="col-span-full">Reason<textarea className={field} required minLength={5} maxLength={500} name="reason" /></label>
        <p className="col-span-full text-xs">Weekly offs are excluded when the request is submitted.</p>
        {error && <p role="alert" className="col-span-full text-[var(--color-danger)]">{error}</p>}
      </div>
      <FormActions busy={isLoading} onClose={onClose}>{isLoading ? "Submitting..." : "Submit request"}</FormActions>
    </form>
  </DirectoryDialog>;
}

export function ReviewLeave({ personal = false, id, employees, onClose, onSaved }) {
  const { role, user, employee } = useWorkspace();
  const { currentData: row, error, refetch } = useLeaveRequestQuery({ id, own: personal, userId: user.id });
  const [approve, approving] = useApproveLeaveMutation();
  const [reject, rejecting] = useRejectLeaveMutation();
  const [cancel, cancelling] = useCancelLeaveMutation();
  const busy = approving.isLoading || rejecting.isLoading || cancelling.isLoading;
  const [choice, setChoice] = useState("");
  const [message, setMessage] = useState("");
  const outsideTeam = !personal && role === ROLES.MANAGER &&
    !directReports(employees?.currentData || [], employee?.id).some(e => e.id === row?.employeeId);
  const own = personal || employees?.data?.some(e => e.id === row?.employeeId && e.user?.id === user.id);
  const pending = !outsideTeam && row?.status === "PENDING";
  const actions = [];
  if (pending && own === false && hasPermission(role, PERMISSIONS.LEAVES_APPROVE)) actions.push("Approve");
  if (pending && own === false && hasPermission(role, PERMISSIONS.LEAVES_REJECT)) actions.push("Reject");
  const canCancel = personal
    ? pending && hasPermission(role, PERMISSIONS.EMPLOYEE_SELF_LEAVES_CANCEL)
    : (pending || row?.status === "APPROVED") && hasPermission(role, PERMISSIONS.LEAVES_CANCEL);
  if (canCancel) actions.push("Cancel leave");

  async function submit(event) {
    event.preventDefault();
    if (busy || !actions.includes(choice)) return;
    const note = new FormData(event.currentTarget).get("note")?.trim();
    if ((choice === "Reject" || note) && (!note || note.length < 5)) return setMessage("Enter at least 5 characters for the note.");
    setMessage("");
    try {
      const save = { Approve: approve, Reject: reject, "Cancel leave": cancel }[choice];
      const result = await save({ id, note, own: personal }).unwrap();
      onSaved("Leave request " + result.status.toLowerCase() + ".");
    } catch (err) {
      setMessage(err.message);
      if (err.status === 409) refetch();
    }
  }
  return <DirectoryDialog {...dialog} title="Request details" busy={busy} onClose={onClose}>
    <div className="space-y-4 p-5">
      {error ? <p role="alert">{error.message} <button onClick={refetch} className="underline">Retry</button></p>
        : !row ? <p>Loading request...</p> : outsideTeam ? <p role="alert">This request is outside your team.</p> : <>
          <h3 className="font-bold">{row.employee.fullName} ({row.employee.employeeCode})</h3>
          <p>{row.leaveType.name} / {row.status}</p>
          <p>{row.from} to {row.to} ({row.days} days, {row.dayPart.toLowerCase().replace("_", " ")})</p>
          <p className="whitespace-pre-wrap break-words"><strong>Reason</strong> {row.reason}</p>
          <p>Submitted by {row.createdBy?.fullName} on {stamp(row.createdAt)}</p>
          {row.decidedAt && <p>Reviewed by {row.decidedBy?.fullName} on {stamp(row.decidedAt)}</p>}
          {row.decisionNote && <p className="break-words"><strong>Decision note</strong> {row.decisionNote}</p>}
          {row.cancelledAt && <p>Cancelled by {row.cancelledBy?.fullName} on {stamp(row.cancelledAt)}</p>}
          {pending && !personal && employees.error && <p role="alert">Cannot verify reviewer. <button onClick={employees.refetch}>Retry</button></p>}
          {pending && !personal && own && <p>Another reviewer must decide your request.</p>}
          <div className="flex flex-wrap gap-2">{actions.map(name =>
            <button key={name} disabled={busy} aria-pressed={name === choice} className={action + " aria-pressed:ring-2 aria-pressed:ring-offset-2"}
              onClick={() => { setChoice(name); setMessage(""); }}>{name}</button>)}</div>
          {actions.includes(choice) && <form onSubmit={submit} className="space-y-3">
            {choice === "Cancel leave" ? <p>Cancel this request and release any reserved or used leave?</p>
              : <label>Decision note {choice === "Approve" ? "(optional)" : "(required)"}
                <textarea className={field} name="note" required={choice === "Reject"} minLength={5} maxLength={500} /></label>}
            <button className={action} disabled={busy}>{busy ? "Saving..." : "Confirm " + choice.toLowerCase()}</button>
          </form>}
          {message && <p role="alert">{message}</p>}
        </>}
    </div>
  </DirectoryDialog>;
}
