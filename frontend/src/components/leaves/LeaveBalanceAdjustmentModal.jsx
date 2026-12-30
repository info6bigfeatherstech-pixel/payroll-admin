import { allocationMinimum, allocationError, balanceDays } from "../../services/leaveAllocation";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { useSetLeaveBalanceMutation } from "../../services/leaveApi";

export default function LeaveBalanceAdjustmentModal({ employee, year, type, balance, onClose, onSaved }) {
  const [save, { isLoading, error }] = useSetLeaveBalanceMutation();
  const [days, setDays] = useState(balance?.allocated ?? "");
  const minimum = allocationMinimum(balance);
  const allocated = Number(days);
  const validation = allocationError(days, type, balance);

  async function submit(event) {
    event.preventDefault();
    if (validation || isLoading) return;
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
          <input required type="number" className={field} min={minimum} max={366} step="0.25" value={days} onChange={e => setDays(e.target.value)} />
        </label>
        </FormSection>
        <p className="form-hint">This replaces the annual allocation. Enter at least {minimum} days in steps of 0.25.</p>
        <p className="allocation-preview" aria-live="polite">Current available balance: {balanceDays(balance?.available ?? 0)} days</p>
        {validation && days !== "" && <p role="alert" className="text-[var(--color-danger)]">{validation}</p>}
        {error && <p role="alert" className="text-[var(--color-danger)]">{error.message}</p>}
      </div>
      <FormActions busy={isLoading} disabled={!!validation || allocated === balance?.allocated} onClose={onClose}>
        {isLoading ? "Saving..." : "Save allocation"}
      </FormActions>
    </form>
  </DirectoryDialog>;
}
