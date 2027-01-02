import { useState } from "react";

export default function EmployeePicker({ people, ids, onChange, limit, lookup }) {
  const [search, setSearch] = useState("");
  const rows = lookup ? people : people.filter(person => (person.fullName + " " + person.employeeCode)
    .toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="space-y-2">
    <div className="flex justify-between gap-2 font-semibold">
      Employees <span className="text-xs text-blue-700">{ids.length} selected{limit != null && " / " + limit}</span>
    </div>
    <input type="search" className="w-full rounded border px-3 py-2" aria-label="Search employees"
      placeholder="Search by name or employee code" maxLength={lookup ? 80 : undefined} value={lookup?.value ?? search}
      onChange={event => (lookup?.change ?? setSearch)(event.target.value)} />
    {lookup?.message}
    {(!lookup || rows.length > 0 || !lookup.message) && <div className="max-h-60 divide-y overflow-auto rounded border">
      {rows.map(person => {
        const checked = ids.includes(person.id);
        return <label key={person.id} className="flex items-center gap-3 p-3 hover:bg-blue-50">
          <input type="checkbox" checked={checked} disabled={!checked && limit != null && ids.length >= limit}
            onChange={() => onChange(checked ? ids.filter(id => id !== person.id) : [...ids, person.id])} />
          <span className="min-w-0 break-words">{person.fullName}</span>
          <span className="ml-auto text-xs text-slate-600">{person.employeeCode}</span>
        </label>;
      })}
      {!rows.length && <p className="p-3">No matching employees.</p>}
    </div>}
  </div>;
}
