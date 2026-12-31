import { Search } from "lucide-react";

export default function ProjectFilters({ filters, onChange }) {
  return <div className="flex flex-wrap items-center gap-3 pb-4">
    <label className="relative w-full sm:w-56">
      <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-500" />
      <input type="search" aria-label="Search projects" placeholder="Search projects" maxLength={80}
        className="w-full rounded border px-3 pl-9" value={filters.search}
        onChange={e => onChange({ search: e.target.value })} />
    </label>
    <select aria-label="Filter by project status" className="px-3" value={filters.status} onChange={e => onChange({ status: e.target.value })}>
      <option value="">All statuses</option><option value="true">Active</option><option value="false">Inactive</option>
    </select>
    {(filters.search || filters.status) && <button className="text-xs font-semibold text-blue-700" onClick={() => onChange({ search: "", status: "" })}>Clear filters</button>}
  </div>;
}
