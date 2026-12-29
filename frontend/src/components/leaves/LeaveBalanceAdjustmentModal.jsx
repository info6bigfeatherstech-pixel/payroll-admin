import { useState } from "react";
import { CalendarDays } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { useSetLeaveBalanceMutation } from "../../services/leaveApi";

export default function LeaveBalanceAdjustmentModal({ employee, year, type, balance, onClose, onSaved }) {
  const [save, { isLoading, error }] = useSetLeaveBalanceMutation();
  const [days, setDays] = useState(balance?.allocated ?? "");
  const minimum = (balance?.used ?? 0) + (balance?.pending ?? 0);
  const allocated = Number(days);
  const valid = days !== "" && allocated >= minimum && allocated <= 366 && Number.isInteger(allocated * 2);

  async function submit(event) {
    event.preventDefault();
    if (!valid || isLoading) return;
    const result = await save({ employeeId: employee.id, leaveTypeId: type.id, year, allocated });
    if (!result.error) onSaved(type.name + " allocation saved for " + employee.fullName + " (" + year + ").");
  }

  return <DirectoryDialog title="Set yearly allocation" section="Leave Management" icon={CalendarDays} busy={isLoading} onClose={onClose}>
    <form onSubmit={submit}>
      <div className="space-y-4 p-5">
        <FormSection title={type.name + " / " + year} icon={CalendarDays}>
        <p className="col-span-full font-semibold">{employee.fullName} ({employee.employeeCode})</p>
        <dl className="allocation-summary col-span-full">
          {["Allocated", "Used", "Pending"].map(label => <div key={label}>
            <dt>{label}</dt><dd>{balance?.[label.toLowerCase()] ?? 0}</dd>
          </div>)}
        </dl>
        <label className="col-span-full">New annual total (days)
          <input required type="number" className={field} min={minimum} max={366} step="0.5" value={days} onChange={e => setDays(e.target.value)} />
        </label>
        </FormSection>
        <p className="form-hint">This replaces the annual allocation. Used and pending days require at least {minimum} days.</p>
        <p className="allocation-preview" aria-live="polite">{valid ? "Available after saving: " + (allocated - minimum) + " days" : "Enter " + minimum + " to 366 days in half-day steps."}</p>
        {error && <p role="alert" className="text-[var(--color-danger)]">{error.message}</p>}
      </div>
      <FormActions busy={isLoading} disabled={!valid || allocated === balance?.allocated} onClose={onClose}>
        {isLoading ? "Saving..." : "Save allocation"}
      </FormActions>
    </form>
  </DirectoryDialog>;
}
