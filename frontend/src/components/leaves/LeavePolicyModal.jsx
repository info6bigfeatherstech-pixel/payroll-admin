import { useState } from "react";
import { CalendarDays, SlidersHorizontal } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { useCreateLeaveTypeMutation, useDeactivateLeaveTypeMutation, useUpdateLeaveTypeMutation } from "../../services/leaveApi";

export default function LeavePolicyModal({ type, toggle, onClose, onSaved }) {
  const [create, creating] = useCreateLeaveTypeMutation();
  const [update, updating] = useUpdateLeaveTypeMutation();
  const [deactivate, disabling] = useDeactivateLeaveTypeMutation();
  const [error, setError] = useState("");
  const busy = creating.isLoading || updating.isLoading || disabling.isLoading;
  const verb = toggle ? (type.isActive ? "Deactivate" : "Reactivate") : type ? "Edit" : "Create";

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      if (toggle) {
        if (type.isActive) await deactivate(type.id).unwrap();
        else await update({ id: type.id, isActive: true }).unwrap();
        onSaved(type.name + (type.isActive ? " deactivated." : " reactivated."));
        return;
      }
      const body = {
        name: form.get("name").trim(),
        code: form.get("code").trim().toUpperCase(),
        description: form.get("description").trim() || null,
        isPaid: form.has("isPaid"),
        allowHalfDay: form.has("allowHalfDay"),
        allowShortLeave: form.has("allowShortLeave"),
        allowHourlyLeave: form.has("allowHourlyLeave"),
      };
      if (body.name.length < 2) return setError("Enter a name of at least two characters.");
      if (type) await update({ id: type.id, ...body }).unwrap();
      else await create(body).unwrap();
      onSaved(body.name + " saved.");
    } catch (err) {
      setError(err.message);
    }
  }

  return <DirectoryDialog title={verb + " leave type"} section="Leave Management" icon={CalendarDays} busy={busy} onClose={onClose}>
    <form onSubmit={submit}>
      <div className="space-y-4 p-5">
        {toggle ? <p>{verb} <strong>{type.name}</strong>? {type.isActive
          ? "Employees will no longer be able to request this type. Resolve pending requests first."
          : "Employees will be able to request this type again."}</p> : <>
          <FormSection title="Leave type details" icon={CalendarDays}>
          <label>Name<input placeholder="Casual Leave" required name="name" className={field} minLength={2} maxLength={80} defaultValue={type?.name} /></label>
          <label className="block">Code<input placeholder="CL" required name="code" className={field + " uppercase"} pattern="[A-Za-z][A-Za-z0-9_]{1,49}"
            title="Use 2 to 50 letters, digits or underscores, starting with a letter" maxLength={50} defaultValue={type?.code} /></label>
          <label className="col-span-full">Description (optional)<textarea name="description" className={field} maxLength={255} defaultValue={type?.description || ""} /></label>
          </FormSection>
          <FormSection title="Leave rules" icon={SlidersHorizontal}>
            <label><input type="checkbox" name="isPaid" defaultChecked={type?.isPaid ?? true} /> Paid leave</label>
            <label><input type="checkbox" name="allowHalfDay" defaultChecked={type?.allowHalfDay ?? true} /> Allow half days</label>
            <label><input type="checkbox" name="allowShortLeave" defaultChecked={type?.allowShortLeave} /> Allow short leave</label>
            <label><input type="checkbox" name="allowHourlyLeave" defaultChecked={type?.allowHourlyLeave} /> Allow hourly leave</label>
          </FormSection>
          <p className="form-hint">Company settings also apply. These rules are locked once a request or balance exists for this type.</p>
        </>}
        {error && <p role="alert" className="text-[var(--color-danger)]">{error}</p>}
      </div>
      <FormActions busy={busy} onClose={onClose}>{busy ? "Saving..." : toggle ? verb : "Save type"}</FormActions>
    </form>
  </DirectoryDialog>;
}
