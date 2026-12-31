import { useState } from "react";
import { FolderKanban, Plus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { action } from "../components/DirectoryDialog";
import ProjectPagination from "../components/projects/ProjectPagination";
import ProjectTable from "../components/projects/ProjectTable";
import ProjectFilters from "../components/projects/ProjectFilters";
import ProjectFormDialog from "../components/projects/ProjectFormDialog";
import { ProjectResult } from "../components/projects/ProjectOverview";
import { canManageProject, projectPage, resetProjectPage } from "../components/projects/projectRules";
import { useWorkspace } from "../context/WorkspaceContext";
import { useProjectsQuery } from "../services/projectApi";
import { useSearch } from "../services/workforce";

export default function Projects() {
  const { role, employee, employeeError, retryEmployee } = useWorkspace();
  const [filters, setFilters] = useState({ search: "", status: "", page: 1, pageSize: 20 });
  const { page, pageSize, status } = filters;
  const [dialog, open] = useState(null);
  const [notice, notify] = useState("");
  const search = useSearch(filters.search);
  const pending = filters.search.trim() !== search;
  const query = useProjectsQuery({ search, status, page, pageSize }, {
    skip: pending,
    refetchOnMountOrArgChange: true,
  });
  const result = query.currentData;
  const busy = pending || query.isFetching || query.isLoading;
  const meta = query.error ? undefined : result?.meta;

  // A mutation can remove the last match on a filtered page.
  if (!busy && meta && page > Math.max(1, meta.totalPages)) {
    setFilters({ ...filters, page: projectPage(page, meta.totalPages) });
  }

  function change(next) {
    setFilters(resetProjectPage({ ...filters, ...next }));
    notify("");
  }

  return <div className="space-y-4 text-sm text-[var(--color-text-primary)]">
    <PageHeader title="Projects" section="Workspace" icon={FolderKanban}
      description={result && !query.error ? result.meta.total + (search || filters.status ? " matching projects" : " total projects") : ""}>
      {canManageProject(role, employee) && <button className={action + " inline-flex items-center gap-2"} onClick={() => open({})}><Plus size={16} /> Create Project</button>}
    </PageHeader>
    {employeeError && <p role="alert">{employeeError.message} <button onClick={retryEmployee}>Retry</button></p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-100 p-3 text-emerald-900">{notice}</p>}
    <section>
      <ProjectFilters filters={filters} onChange={change} />
      <ProjectResult query={query}>
        {result && <ProjectTable result={result} open={open} />}
      </ProjectResult>
      <ProjectPagination page={page} pageSize={pageSize} meta={meta} busy={busy}
        onPage={next => setFilters({ ...filters, page: next })}
        onSize={size => change({ pageSize: size })} />
    </section>
    {dialog && <ProjectFormDialog {...dialog} role={role} onClose={() => open(null)} onSuccess={message => {
      notify(message);
      open(null);
    }} />}
  </div>;
}
