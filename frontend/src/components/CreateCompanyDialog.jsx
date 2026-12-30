import { useRef, useState } from "react";
import { Building2, ShieldCheck } from "lucide-react";
import DirectoryDialog, { field, FormActions, FormSection } from "./DirectoryDialog";
import { useCreatePlatformCompanyMutation } from "../services/platformApi";
import { companyInput, creationErrors } from "../utils/companyCreation";

export default function CreateCompanyDialog({ onClose, onCreated }) {
  const [create, { isLoading }] = useCreatePlatformCompanyMutation();
  const [errors, setErrors] = useState({});
  const pending = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const { errors, payload } = companyInput(Object.fromEntries(new FormData(event.currentTarget)));
    setErrors(errors);
    if (Object.keys(errors).length) return;
    pending.current = true;
    try {
      const company = await create(() => payload).unwrap();
      onCreated(company);
    } catch (error) {
      setErrors(creationErrors(error));
    } finally {
      pending.current = false;
    }
  }

  function input(name, label, type = "text", placeholder) {
    return <label>{label}
      <input className={field} name={name} type={type} required={name !== "timezone"}
        autoComplete={type === "password" ? "new-password" : "off"} placeholder={placeholder}
        aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + "-error" : undefined}
        onChange={() => setErrors(previous => ({ ...previous, [name]: undefined, form: undefined }))} />
      {errors[name] && <span id={name + "-error"} role="alert" className="block mt-1 text-xs text-[var(--color-danger)]">{errors[name]}</span>}
    </label>;
  }

  return <DirectoryDialog wide title="Create Company" section="Company management" icon={Building2} busy={isLoading} onClose={onClose}>
    <form noValidate onSubmit={submit}>
      <fieldset className="grid gap-4" disabled={isLoading}>
        <FormSection title="Company Information" icon={Building2}>
          {input("name", "Company Name")}
          {input("code", "Company Code", "text", "COMPANY_CODE")}
          {input("timezone", "Timezone (optional)", "text", "Asia/Kolkata")}
        </FormSection>
        <FormSection title="Initial Company Admin" icon={ShieldCheck}>
          {input("firstName", "First Name")}
          {input("lastName", "Last Name")}
          {input("email", "Email", "email")}
          <p className="form-hint">The admin must change the temporary password at first sign-in.</p>
          {input("password", "Temporary Password", "password")}
          {input("confirm", "Confirm Password", "password")}
          <p className="form-hint">Use 8–72 characters with uppercase, lowercase and a number.</p>
        </FormSection>
      </fieldset>
      {errors.form && <p role="alert" className="p-4 text-[var(--color-danger)]">{errors.form}</p>}
      <FormActions busy={isLoading} onClose={onClose}>{isLoading ? "Creating…" : "Create Company"}</FormActions>
    </form>
  </DirectoryDialog>;
}
