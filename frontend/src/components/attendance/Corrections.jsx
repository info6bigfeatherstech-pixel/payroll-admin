import { MonthNotice } from "./MonthGuard";
import { useMonthGuard } from "./useMonthGuard";
import { companyStamp } from "../../utils/companyTime";
import { useState } from "react";
import { History, Clock3 } from "lucide-react";
import DirectoryDialog, { FormSection, field, FormActions } from "../DirectoryDialog";
import { useWorkspace } from "../../context/WorkspaceContext";
import { useReportingManagersQuery } from "../../services/workforce";
import PunchFields from "./PunchFields";
import { duration, label } from "../../services/attendanceRecords";
import { useCorrectionsQuery, useCorrectionDetailQuery, useSaveCorrectionMutation } from "../../services/correctionApi";

const button = "rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--color-surface-hover)] disabled:opacity-40";
const stamp = (value, timezone) => value ? companyStamp(value, timezone, { dateStyle: "short", timeStyle: "medium" }) + " " + timezone : "--";
const person = employee => employee ? employee.fullName + " (" + employee.employeeCode + ")" : "--";

function EmployeePicker({ selected, onChange }) {
  const { data = [], isLoading, error, refetch } = useReportingManagersQuery();
  const [search, setSearch] = useState("");
  const options = data.filter(item => item.id === selected || person(item).toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="col-span-full grid gap-3 sm:grid-cols-2">
    <label>Find employee<input type="search" placeholder="Name or employee code" className={field}
      value={search} onChange={e => { setSearch(e.target.value); onChange(""); }} /></label>
    <label>Employee<select required className={field} value={selected} onChange={e => onChange(e.target.value)}>
      <option value="">{isLoading ? "Loading..." : "Select employee"}</option>
      {options.map(item => <option key={item.id} value={item.id}>{person(item)}</option>)}
    </select></label>
    {error && <p role="alert">Could not load employees. <button type="button" onClick={refetch}>Retry</button></p>}
  </div>;
}

export function CorrectionForm({ action, row, date, onClose, onSaved }) {
  const { timezone } = useWorkspace();
  const [employeeId, setEmployee] = useState(row?.employee?.id || row?.employeeId || "");
  const [save, { isLoading, error }] = useSaveCorrectionMutation();
  const [verificationError, setVerificationError] = useState(false);
  const adding = action === "add";
  const [shiftDate, setShiftDate] = useState("");
  const guard = useMonthGuard(adding ? row?.date || shiftDate : row?.shiftDate);
  const disabled = guard.blocked || (adding && (!employeeId || !shiftDate));
  const title = adding ? "Add Correction" : label(action) + " Punch";
  async function submit(event) {
    event.preventDefault();
    if (isLoading || disabled) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (adding && values.confirmedShift !== shiftDate) return setVerificationError(true);
    setVerificationError(false);
    const result = await save({ action, values: { ...values, timezone, employeeId, punchId: row?.id } });
    if (result.error) guard.conflict(result.error);
    if (result.data) onSaved(result.data);
  }
  return <DirectoryDialog section="Attendance" title={title} icon={Clock3} busy={isLoading} onClose={onClose}>
    <form onSubmit={submit}>
      <fieldset disabled={isLoading} className="dialog-content space-y-4 text-sm">
        <FormSection title="Correction details" icon={Clock3}>
        {row ? <strong className="col-span-full">{person(row.employee)}</strong> : <EmployeePicker selected={employeeId} onChange={setEmployee} />}
        {adding ? <PunchFields onShiftDate={setShiftDate} employeeId={employeeId} date={date} targetDate={row?.date} /> :
          <p className="col-span-full">{stamp(row.punchedAt, timezone)} · {label(row.source)}<br />{row.shift?.name} · Shift date {row.shiftDate}</p>}
        {verificationError && <p role="alert">Verify the assigned shift before saving.</p>}
        <label className="col-span-full">Reason (5–500 characters)
          <textarea required minLength={5} maxLength={500} rows={3} name="reason" className={field} />
        </label>
        </FormSection>
        <p className="form-hint">This will {adding ? "add a missing punch" : action === "ignore" ? "exclude this punch" : "include this punch again"} and recalculate attendance immediately.</p>
        <MonthNotice guard={guard} />
        {error && !error.details?.months && <p role="alert" className="text-[var(--color-danger)]">{error.message}</p>}
      </fieldset>
      <FormActions busy={isLoading} disabled={disabled} onClose={onClose}>{isLoading ? "Saving..." : title}</FormActions>
    </form>
  </DirectoryDialog>;
}

function Details({ id, own, userId, onClose }) {
  const { timezone } = useWorkspace();
  const { currentData: item, error, refetch } = useCorrectionDetailQuery({ id, own, userId });
  return <DirectoryDialog section="Attendance" title="Correction details" icon={History} onClose={onClose}>
    <div className="dialog-content space-y-3 text-sm">
      {error ? <p role="alert">{error.message} <button onClick={refetch}>Retry</button></p> : !item ? "Loading..." : <>
        <strong>{person(item.employee)} · {label(item.type)}</strong>
        <p>Shift date · {item.shiftDate}<br />Punch · {stamp(item.punch?.punchedAt, timezone)}</p>
        <p className="break-words whitespace-pre-wrap">{item.reason}</p>
        <table className="w-full text-left"><thead><tr><th>Attendance</th><th>Before</th><th>After</th></tr></thead>
          <tbody>{[
            ["Status", label(item.previousStatus), label(item.newStatus)],
            ["Punches", item.previousPunchCount, item.newPunchCount],
            ["Worked", duration(item.previousWorkedMinutes), duration(item.newWorkedMinutes)],
          ].map(([name, before, after]) => <tr key={name}><td className="py-2">{name}</td><td>{before ?? "--"}</td><td>{after ?? "--"}</td></tr>)}</tbody>
        </table>
        <p>Changed by {item.createdBy?.fullName || "--"} · {stamp(item.createdAt, timezone)}</p>
      </>}
    </div>
  </DirectoryDialog>;
}

export function CorrectionHistory({ own = false, employee }) {
  const { timezone } = useWorkspace();
  const { user } = useWorkspace();
  const [filters, setFilters] = useState({ employeeId: employee?.id || "" });
  const [page, setPage] = useState(1);
  const [id, setId] = useState(null);
  const invalid = filters.from && filters.to && filters.from > filters.to;
  const { data: employees } = useReportingManagersQuery(undefined, { skip: own });
  const { currentData, error, refetch, isFetching } = useCorrectionsQuery(
    { own, userId: user.id, page, filters }, { skip: !!invalid, pollingInterval: 60000 });
  function bind(key) {
    return { className: field, value: filters[key] || "", onChange: e => {
      setFilters({ ...filters, [key]: e.target.value });
      setPage(1);
    } };
  }
  const total = currentData?.meta?.total ?? 0;
  return <section className="min-w-0 space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-primary)] sm:p-6">
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-bold">{own ? "My Corrections" : "Correction History"}</h2>
      <button className={button} onClick={() => { setFilters({}); setPage(1); }}>Clear filters</button>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {!own && <label>Employee<select {...bind("employeeId")}>
        <option value="">All employees</option>
        {employee && !employees?.some(item => item.id === employee.id) && <option value={employee.id}>{person(employee)}</option>}
        {employees?.map(item => <option key={item.id} value={item.id}>{person(item)}</option>)}
      </select></label>}
      <label>Type<select {...bind("type")}><option value="">All types</option>
        {["ADD", "IGNORE", "RESTORE"].map(type => <option key={type} value={type}>{label(type)}</option>)}
      </select></label>
      <label>Shift from<input type="date" {...bind("from")} /></label>
      <label>Shift to<input type="date" {...bind("to")} /></label>
      <label>Correction order<select {...bind("sortOrder")}><option value="">Newest first</option><option value="asc">Oldest first</option></select></label>
    </div>
    {invalid ? <p role="alert">Choose an end date on or after the start date.</p> :
      error ? <p role="alert">{error.message} <button className={button} onClick={refetch}>Retry</button></p> :
      !currentData ? <p role="status">Loading corrections...</p> : <>
        <div className="overflow-x-auto"><table className="w-full text-left">
          <thead className="bg-[var(--color-surface-secondary)]"><tr>
            {["Employee", "Shift date", "Type", "Reason", "Changed by", "Details"].map(name => <th key={name} className="whitespace-nowrap p-3">{name}</th>)}
          </tr></thead>
          <tbody>{currentData.data.map(item => <tr key={item.id} className="border-b border-[var(--color-border)]">
            <td className="p-3">{person(item.employee)}</td><td className="whitespace-nowrap p-3">{item.shiftDate}</td>
            <td className="p-3 font-semibold">{label(item.type)}</td><td className="max-w-xs truncate p-3">{item.reason}</td>
            <td className="p-3">{item.createdBy?.fullName || "--"}<div className="text-xs text-[var(--color-text-muted)]">{stamp(item.createdAt, timezone)}</div></td>
            <td className="p-3"><button className={button} onClick={() => setId(item.id)}>View</button></td>
          </tr>)}</tbody>
        </table></div>
        {!currentData.data.length && <p>No corrections match these filters.</p>}
        <div className="flex items-center justify-end gap-3">
          <span>{total} records · Page {page}</span>
          <button className={button} disabled={isFetching || page === 1} onClick={() => setPage(page - 1)}>Previous</button>
          <button className={button} disabled={isFetching || page * 10 >= total} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      </>}
    {id && <Details id={id} own={own} userId={user.id} onClose={() => setId(null)} />}
  </section>;
}
