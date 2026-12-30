import { useRef, useState } from "react";
import { Building2 } from "lucide-react";
import DirectoryDialog, { field, FormActions, FormSection } from "./DirectoryDialog";
import { useUpdatePlatformCompanyMutation } from "../services/platformApi";
import { companyFields, updateErrors } from "../utils/companyCreation";

export default function EditCompanyDialog({ company, onClose, onSaved }) {
  const [values, setValues] = useState({ name: company.name, timezone: company.timezone });
  const [errors, setErrors] = useState({});
  const [update, { isLoading }] = useUpdatePlatformCompanyMutation();
  const pending = useRef(false);
  const { errors: validation, payload } = companyFields(values, company);
  const changed = Object.keys(payload).length > 0;

  async function submit(event) {
    event.preventDefault();
    if (pending.current || !changed) return;
    setErrors(validation);
    if (Object.keys(validation).length) return;
    pending.current = true;
    try {
      onSaved(await update({ id: company.id, ...payload }).unwrap());
    } catch (error) {
      setErrors(updateErrors(error));
    } finally {
      pending.current = false;
    }
  }

  function input(name, label) {
    return <label>{label}
      <input className={field} name={name} required value={values[name]}
        aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined}
        onChange={event => {
          setValues({ ...values, [name]: event.target.value });
          setErrors({ ...errors, [name]: undefined, form: undefined });
        }} />
      {errors[name] && <span id={name + "-error"} role="alert" className="mt-1 block text-xs text-[var(--color-danger)]">{errors[name]}</span>}
    </label>;
  }

  return <DirectoryDialog title="Edit Company" section="Company management" icon={Building2} busy={isLoading} onClose={onClose}>
    <form noValidate onSubmit={submit}>
      <fieldset disabled={isLoading}>
        <FormSection title="Company Information" icon={Building2}>
          {input("name", "Company Name")}
          <label>Company Code<input className={field} readOnly value={company.code} /></label>
          {input("timezone", "Timezone")}
        </FormSection>
      </fieldset>
      {errors.form && <p role="alert" className="p-4 text-[var(--color-danger)]">{errors.form}</p>}
      <FormActions busy={isLoading} disabled={!changed} onClose={onClose}>{isLoading ? "Saving…" : "Save"}</FormActions>
    </form>
  </DirectoryDialog>;
}
