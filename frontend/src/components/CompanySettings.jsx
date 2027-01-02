import { useState } from "react";
import { Building2, Clock3, CalendarDays, Wallet, Info, Pencil, Timer, SlidersHorizontal } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PERMISSIONS } from "../auth/permissions";
import { companyStamp, validZone } from "../utils/companyTime";
import { settingsApi, settingsScope } from "../services/settingsApi";
import { attendanceFields, leaveFields, payrollFields, settingsPatch, timezoneField } from "../services/settingsFields";
import { useRecentAttendanceQuery } from "../services/attendanceApi";
import { officeDate } from "../services/attendanceData";
import CompanyTimeBoundary from "./CompanyTimeBoundary";

const secondary = "text-sm text-[var(--color-text-secondary)]";
const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50";
const primary = button + " bg-[var(--color-accent)] text-slate-950";
const control = "mt-1.5 w-full rounded-lg border border-[var(--color-border-hover)] bg-[var(--color-surface)] p-2 text-sm focus:ring-2 focus:ring-[var(--color-accent)]";
const grid = "grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3";
const sections = {
  attendance: [
    ["Day thresholds", Clock3, attendanceFields.slice(0, 2), "Minimum attendance required for full and half days."],
    ["Short days", Timer, attendanceFields.slice(2, 5), "Eligibility and attendance credit for shorter shifts."],
    ["Punches and breaks", SlidersHorizontal, attendanceFields.slice(5), "Rules for breaks, repeated scans and single punches."],
  ],
  leave: [
    ["Leave options", CalendarDays, leaveFields.slice(0, 3), "Company-wide options for partial leave requests."],
    ["Charges and limits", Timer, leaveFields.slice(3), "Balance deductions and the hourly leave limit."],
  ],
  payroll: [
    ["Payroll day basis", Wallet, payrollFields, "The selected basis defines which days count in a payroll period."],
  ],
};

function Card({ title, icon: Icon, children, action, description }) {
  return <section aria-label={title} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm sm:p-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 rounded-xl bg-[var(--color-accent-light)] p-3 text-[var(--color-accent-dark)]"><Icon size={20} aria-hidden="true" /></span>
        <div><h2 className="text-lg font-bold">{title}</h2>
          {description && <p className={secondary}>{description}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>;
}

function Detail({ label, children }) {
  return <div className="min-w-0 rounded-xl bg-[var(--color-surface-secondary)] px-4 py-3">
    <dt className={secondary}>{label}</dt>
    <dd className="mt-1 text-base font-semibold [overflow-wrap:anywhere]">{children ?? "Unavailable"}</dd>
  </div>;
}

function Badge({ active, yes = "Enabled", no = "Disabled" }) {
  if (typeof active !== "boolean") return "Unavailable";
  return <span className={"inline-flex rounded-full px-2.5 py-1 text-xs font-semibold " +
    (active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700")}>{active ? yes : no}</span>;
}

function stamp(value, zone) {
  if (!value || !Number.isFinite(Date.parse(value)) || !validZone(zone)) return "Unavailable";
  return companyStamp(value, zone) + " " + zone;
}

function optionName(value) {
  return value[0] + value.slice(1).toLowerCase().replaceAll("_", " ");
}

function Field({ field, settings, editor }) {
  const { key, label, toggle, options, min, max, step, unit } = field;
  const value = editor?.draft[key] ?? settings[key];
  if (!editor) {
    let text = value;
    if (toggle) text = <Badge active={value} />;
    else if (value != null && options) text = optionName(value);
    else if (value != null && unit) text = value + (unit === "%" ? "%" : " " + (value === 1 ? unit.slice(0, -1) : unit));
    return <Detail label={label}>{text}</Detail>;
  }
  const error = editor.errors[key];
  const props = {
    name: key, className: control, value: value ?? "", "aria-invalid": Boolean(error),
    "aria-describedby": error ? key + "-error" : undefined,
    onChange: event => editor.change(key, toggle ? event.target.value === "true" : event.target.value),
  };
  return <label className="block min-w-0 text-sm font-medium">
    {label}{unit && " (" + unit + ")"}
    {toggle || options ? <select {...props}>
      {value == null && <option value="" disabled>Select...</option>}
      {toggle ? <><option value="true">Enabled</option><option value="false">Disabled</option></>
        : options.map(item => <option key={item} value={item}>{optionName(item)}</option>)}
    </select> : min != null ? <input {...props} type="number" min={min} max={max} step={step} />
      : <input {...props} maxLength={64} autoComplete="off" list="company-zones" />}
    {error && <span id={key + "-error"} className="mt-1 block text-xs text-red-700">{error}</span>}
  </label>;
}

function PayrollBasis({ settings, editor }) {
  const { key, options } = payrollFields[0];
  const selected = editor?.draft[key] ?? settings[key];
  const Item = editor ? "label" : "div";
  return <div className="grid gap-4 sm:grid-cols-2">
    {options.map(value => <Item key={value} className={"flex items-start gap-3 rounded-xl border p-4 " +
      (editor ? "cursor-pointer " : "") + (selected === value
        ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]" : "border-[var(--color-border)]")}>
      {editor && <input type="radio" className="mt-1 accent-[var(--color-primary)]" name={key}
        value={value} checked={selected === value} onChange={() => editor.change(key, value)} />}
      <span className="flex-1">
        <strong className="block">{optionName(value)} days</strong>
        <span className={secondary}>{value === "CALENDAR" ? "Every date in the period." : "Only scheduled working days."}</span>
      </span>
      {selected === value && <span className="text-xs font-bold">{editor ? "Selected" : "Current"}</span>}
    </Item>)}
    {!options.includes(selected) && <p role="status">Payroll day basis unavailable.</p>}
    {editor?.errors[key] && <p role="alert" className="text-sm text-red-700">{editor.errors[key]}</p>}
  </div>;
}

function Profile({ settings, editor, editButton }) {
  const { company, companyLoading, companyError, retryCompany } = useWorkspace();
  const zone = settings?.timezone ?? company?.timezone;
  const timezone = settings ? <Field field={timezoneField} settings={settings} editor={editor} />
    : company?.timezone && <Detail label="Company timezone">{company.timezone}</Detail>;
  return <Card title="Company profile" icon={Building2} action={<div className="flex items-center gap-3">{company && !companyError && !companyLoading &&
    <Badge active={company.isActive} yes="Active" no="Inactive" />}{editButton}</div>}>
    {companyLoading ? <p role="status">Loading company profile...</p> :
      companyError || !company ? <p role="alert">{companyError?.message || "Company profile unavailable."}{" "}
        {retryCompany && <button type="button" className="underline" onClick={retryCompany}>Retry</button>}</p> :
      <dl className={grid}>
        <Detail label="Company name">{company.name}</Detail>
        <Detail label="Company code">{company.code}</Detail>
        <Detail label="Company ID">{company.id}</Detail>
        {!editor && timezone}
        <Detail label="Created">{stamp(company.createdAt, zone)}</Detail>
        <Detail label="Updated">{stamp(company.updatedAt, zone)}</Detail>
      </dl>}
    {editor ? <div className="mt-5 max-w-md">{timezone}</div> :
      (companyLoading || companyError || !company) && <dl className="mt-4">{timezone}</dl>}
    {editor && <>
      <datalist id="company-zones">{Intl.supportedValuesOf?.("timeZone").map(zone => <option key={zone} value={zone} />)}</datalist>
      <p className={secondary + " mt-2"}>Use an IANA timezone. This affects office dates and punch times across the company.</p>
    </>}
  </Card>;
}

function PersonalShift() {
  const { user, timezone } = useWorkspace();
  const { currentData, error, isFetching, refetch } = useRecentAttendanceQuery({
    userId: user.id, today: officeDate(timezone),
  });
  const day = currentData?.find(record => record.shift);
  const shift = day?.shift;
  return <Card title="My last recorded shift" icon={Clock3}>
    {error ? <p role="alert">Shift unavailable. <button type="button" className="underline" onClick={refetch}>Retry</button></p> :
      isFetching ? <p role="status">Loading shift...</p> :
      !shift ? <p>No shift found in your five most recent attendance records.</p> :
      <dl className={grid}>
        <Detail label="Attendance date">{day.date}</Detail>
        <Detail label="Shift">{shift.name}</Detail>
        <Detail label="Working hours">{shift.startTime} - {shift.endTime}{shift.crossesMidnight && " (next day)"}</Detail>
      </dl>}
  </Card>;
}

export default function CompanySettings({ tab, onDirty, onSaving }) {
  const { role, settings, user, employee, company, settingsLoading, settingsError } = useWorkspace();
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(false);
  const [save, mutation] = settingsApi.useUpdateCompanySettingsMutation();
  const canEdit = settings && !settingsLoading && !settingsError && hasPermission(role, PERMISSIONS.SETTINGS_EDIT);
  const editing = Boolean(canEdit && draft);
  const { changes, errors } = editing ? settingsPatch(settings, draft) : { changes: {}, errors: {} };
  for (const [key, messages] of Object.entries(mutation.error?.details?.fieldErrors ?? {})) {
    errors[key] = Array.isArray(messages) ? messages.join(" ") : messages;
  }
  const editor = editing ? { draft, errors, change(key, value) {
    if (mutation.error) mutation.reset();
    onDirty(true);
    setDraft(previous => ({ ...previous, [key]: value }));
  } } : null;
  const Group = editing ? "div" : "dl";
  const Wrapper = editing ? "form" : "div";
  const invalid = Object.keys(errors).length > 0;
  async function submit(event) {
    event.preventDefault();
    if (!editing || invalid || mutation.isLoading || !Object.keys(changes).length) return;
    onSaving(true);
    const result = await save({ scope: settingsScope(user), draft: changes });
    onSaving(false);
    if (result.data) {
      onDirty(false);
      setDraft(null);
      setSaved(true);
    }
  }

  if (!hasPermission(role, PERMISSIONS.SETTINGS_VIEW)) return null;
  if (tab === "departments") return <Card title="My organization" icon={Building2}>
    <dl className={grid}>
      <Detail label="Company">{company?.name}</Detail>
      <Detail label="Department">{employee?.department?.name || "Not assigned"}</Detail>
    </dl>
  </Card>;
  if (tab === "workingHours") return <CompanyTimeBoundary><PersonalShift /></CompanyTimeBoundary>;

  const editButton = canEdit && !editing && <button type="button" className={primary} onClick={() => {
    setDraft({});
    setSaved(false);
  }}><Pencil size={15} /> {tab === "company" ? "Edit timezone" : "Edit settings"}</button>;

  return <Wrapper className="space-y-4" {...(editing && { onSubmit: submit, noValidate: true })}>
    {saved && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">Changes saved.</p>}
    <fieldset disabled={mutation.isLoading} className="min-w-0 space-y-4">
      {tab === "company" && <Profile settings={settings} editor={editor} editButton={editButton} />}
      <CompanyTimeBoundary>
        {settings && <>
          {sections[tab]?.map(([title, icon, fields, description], index) =>
            <Card key={title} title={title} icon={icon} description={description} action={index === 0 && editButton}>
            {tab === "payroll" ? <PayrollBasis settings={settings} editor={editor} /> :
            <Group className={fields.length === 2 ? "grid gap-4 sm:grid-cols-2" : grid}>{fields.map(field =>
              <Field key={field.key} field={field} settings={settings} editor={editor} />)}</Group>}
          </Card>)}
          {tab === "company" && <Card title="Settings information" icon={Info}>
            <dl className={grid}>
              <Detail label="Settings ID">{settings.id}</Detail>
              <Detail label="Created">{stamp(settings.createdAt, settings.timezone)}</Detail>
              <Detail label="Last updated">{stamp(settings.updatedAt, settings.timezone)}</Detail>
            </dl>
          </Card>}
        </>}
      </CompanyTimeBoundary>
    </fieldset>
    {editing && <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-lg">
      {(invalid || mutation.error) && <p role="alert" className="mr-auto text-sm text-red-700">
        {mutation.error?.message || "Check the highlighted fields."}</p>}
      <button type="button" className={button} disabled={mutation.isLoading} onClick={() => {
        mutation.reset();
        onDirty(false);
        setDraft(null);
      }}>Cancel</button>
      <button type="submit" className={primary} disabled={invalid || mutation.isLoading || !Object.keys(changes).length}>
        {mutation.isLoading ? "Saving..." : "Save changes"}
      </button>
    </div>}
  </Wrapper>;
}
