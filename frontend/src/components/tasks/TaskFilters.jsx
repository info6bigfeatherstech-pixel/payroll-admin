import { useState } from "react";
import { ROLES } from "../../auth/permissions";
import { useGetDepartmentOptionsQuery } from "../../services/departmentApi";
import { useProjectsQuery } from "../../services/projectApi";
import { useTaskAssigneesQuery } from "../../services/taskApi";

export default function TaskFilters({ filters, change, control, role }) {
  const [page, setPage] = useState(1);
  const projects = useProjectsQuery({ page, pageSize: 100 });
  const people = useTaskAssigneesQuery({}, {});
  const canReadUnits = [ROLES.SUPER_ADMIN, ROLES.HR, ROLES.MANAGER].includes(role);
  const units = useGetDepartmentOptionsQuery(undefined, { skip: !canReadUnits });
  const employees = people.currentData || [];
  const departments = canReadUnits ? units.currentData?.data || [] :
    [...new Map(employees.filter(e => e.department).map(e => [e.department.id, e.department])).values()];
  const pages = projects.currentData?.meta?.totalPages || 1;

  function bind(key) {
    return { className: control + " max-w-full", value: filters[key] || "",
      onChange: event => change({ [key]: event.target.value }) };
  }

  return <div className="flex flex-wrap items-end gap-3 px-4 pb-4">
    <select aria-label="Project" {...bind("projectId")}>
      <option value="">All projects</option>
      {projects.currentData?.data.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
    {(pages > 1 || page > 1) && <span>
      <button disabled={page === 1 || projects.isFetching} onClick={() => { setPage(page - 1); change({ projectId: "" }); }}>Previous projects</button>
      {" · "}{page}{" · "}
      <button disabled={page >= pages || projects.isFetching} onClick={() => { setPage(page + 1); change({ projectId: "" }); }}>Next projects</button>
    </span>}
    <select aria-label="Department" {...bind("departmentId")}>
      <option value="">All departments</option>
      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
    </select>
    <select aria-label="Assignee" {...bind("assigneeId")}>
      <option value="">All assignees</option>
      {employees.map(e => <option key={e.id} value={e.id}>{e.fullName} · {e.employeeCode}</option>)}
    </select>
    <label>Due from <input type="date" max={filters.dueTo} {...bind("dueFrom")} /></label>
    <label>Due to <input type="date" min={filters.dueFrom} {...bind("dueTo")} /></label>
    <select aria-label="Sort by" {...bind("sortBy")}>
      {Object.entries({ createdAt: "Created", updatedAt: "Updated", dueDate: "Due date", title: "Title", status: "Status", priority: "Priority" })
        .map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    <select aria-label="Sort order" {...bind("sortOrder")}><option value="desc">Descending</option><option value="asc">Ascending</option></select>
    {[projects, people, units].map((query, i) => query.error && <p key={i} role="alert">{query.error.message} <button onClick={query.refetch}>Retry</button></p>)}
  </div>;
}
