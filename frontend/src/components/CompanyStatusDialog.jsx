import { useRef, useState } from "react";
import { CheckCircle2, CirclePause } from "lucide-react";
import DirectoryDialog, { FormActions } from "./DirectoryDialog";
import { useUpdatePlatformCompanyMutation, validCompanyId } from "../services/platformApi";
import { updateErrors } from "../utils/companyCreation";

export default function CompanyStatusDialog({ company, onClose, onUpdated }) {
  const [update, { isLoading }] = useUpdatePlatformCompanyMutation();
  const [error, setError] = useState("");
  const pending = useRef(false);
  const { id, name, isActive } = company;
  const valid = validCompanyId(id);
  const action = isActive ? "Deactivate" : "Activate";

  async function confirm() {
    if (!valid || pending.current) return;
    pending.current = true;
    setError("");
    try {
      onUpdated(await update({ id, statusChange: !isActive }).unwrap());
    } catch (failure) {
      setError(updateErrors(failure).form || "Unable to change company status.");
    } finally {
      pending.current = false;
    }
  }

  return <DirectoryDialog title={action + " company"} section="Company management"
    icon={isActive ? CirclePause : CheckCircle2} busy={isLoading} onClose={onClose}>
    <div className="dialog-content space-y-3 p-5 sm:p-6">
      <h3 className="text-lg font-semibold [overflow-wrap:anywhere]">{action} {name}?</h3>
      <p>Current status <strong>{isActive ? "Active" : "Inactive"}</strong></p>
      {isActive ? <>
        <p>The company will become inactive. While inactive, company users cannot sign in and their sessions will fail validation.</p>
        <p>The company and its data will not be deleted.</p>
      </> : <p>Eligible users can access the company again, subject to normal authentication and account permissions.</p>}
      {(!valid || error) && <p role="alert" className="text-[var(--color-danger)]">{valid ? error : "Invalid or missing company ID."}</p>}
    </div>
    <FormActions busy={isLoading} disabled={!valid} danger={isActive} onClose={onClose} onConfirm={confirm}>
      {isLoading ? "Updating…" : isActive ? "Confirm deactivation" : "Confirm activation"}
    </FormActions>
  </DirectoryDialog>;
}
