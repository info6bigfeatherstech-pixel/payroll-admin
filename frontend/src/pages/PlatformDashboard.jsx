import { useEffect, useState } from "react";
import { Building2, CheckCircle2, CirclePause, ShieldCheck, Users } from "lucide-react";
import PageHeader from "../components/PageHeader";
import DirectoryDialog from "../components/DirectoryDialog";
import CreateCompanyDialog from "../components/CreateCompanyDialog";
import EditCompanyDialog from "../components/EditCompanyDialog";
import CompanyStatusDialog from "../components/CompanyStatusDialog";
import { useWorkspace } from "../context/WorkspaceContext";
import { hasPermission, PLATFORM_PERMISSIONS } from "../auth/permissions";
import { companySortFields, usePlatformCompaniesQuery, usePlatformCompanyQuery, validCompanyId } from "../services/platformApi";

const action = "inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[var(--color-accent)] hover:bg-[var(--color-primary-hover)]";
const secondary = "inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] px-3 py-2 text-sm font-semibold hover:bg-[var(--color-surface-secondary)] disabled:opacity-50";
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function Metric({ icon: Icon, label, query, tone }) {
  const total = query?.currentData?.total;
  return <div className="workspace-panel">
    <dt className="flex flex-wrap items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
      <span className={`rounded-xl p-2 ${tone}`}><Icon size={18} aria-hidden="true" /></span>{label}
    </dt>
    <dd className="mt-3 font-semibold tabular-nums">
      {!query ? <span className="text-sm">Unavailable</span> :
        query.isError ? <button className={secondary} onClick={query.refetch}>Retry count</button> :
        query.isFetching || total == null ? <span role="status">Loading…</span> :
        <span className="text-3xl">{total.toLocaleString()}</span>}
    </dd>
  </div>;
}

function CompanyDetailsDialog({ id, onClose, onSaved }) {
  const valid = validCompanyId(id);
  const { currentData: company, error, isFetching, refetch } = usePlatformCompanyQuery(id, {
    skip: !valid, refetchOnMountOrArgChange: Boolean(onSaved),
  });
  if (onSaved && company && !isFetching && !error) {
    return <EditCompanyDialog company={company} onClose={onClose} onSaved={onSaved} />;
  }
  return <DirectoryDialog icon={Building2} section="Company management" title={onSaved ? "Edit Company" : "Company details"} onClose={onClose}>
    <div className="dialog-content p-5 sm:p-6">
      {!valid ? <p role="alert">Invalid or missing company ID.</p> :
        isFetching ? <p role="status">Loading company details…</p> :
        error ? <div className="space-y-3">
          <p role="alert">{error.status === 404 ? "Company not found." : error.message || "Could not load company details."}</p>
          <button type="button" className={secondary} onClick={refetch}>Retry</button>
        </div> : company && <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h3 className="min-w-0 text-xl font-semibold [overflow-wrap:anywhere]">{company.name}</h3>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${company.isActive
              ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
              : "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>
              {company.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div><dt>Company code</dt><dd className="font-semibold [overflow-wrap:anywhere]">{company.code}</dd></div>
            <div><dt>Timezone</dt><dd className="[overflow-wrap:anywhere]">{company.timezone}</dd></div>
            {[["Created", company.createdAt], ["Last updated", company.updatedAt]].map(([label, value]) =>
              <div key={label}><dt>{label}</dt><dd>{Number.isFinite(Date.parse(value))
                ? <time dateTime={value}>{date.format(new Date(value))}</time> : "Unavailable"}</dd></div>)}
          </dl>
        </>}
    </div>
  </DirectoryDialog>;
}

function Companies({ directory, canCreate, canEdit }) {
  const [statusTarget, setStatusTarget] = useState(null);
  const [editId, setEditId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ page: 1, pageSize: 20, sortBy: "createdAt", sortOrder: "desc" });
  const { page, search: term } = filters;
  const draft = search.trim();
  const waiting = draft !== (term ?? "");
  const filtered = Boolean(draft) || filters.isActive !== undefined;
  // Retain the current subscription until the new term and page can be applied together.
  useEffect(() => {
    if (!draft || draft === term) return;
    const timer = setTimeout(() => {
      setFilters(previous => ({ ...previous, page: 1, search: draft }));
    }, 350);
    return () => clearTimeout(timer);
  }, [draft, term]);
  function setPage(page) {
    setFilters(previous => ({ ...previous, page }));
  }
  function changeFilters(changes) {
    setFilters(previous => ({ ...previous, ...changes, page: 1 }));
  }
  function changeSearch(value) {
    setSearch(value);
    if (!value.trim()) changeFilters({ search: undefined });
  }
  const options = { refetchOnMountOrArgChange: true };
  const list = usePlatformCompaniesQuery(directory ? filters : { page: 1, pageSize: 5 }, options);
  const counts = { ...options, skip: directory };
  const active = usePlatformCompaniesQuery({ pageSize: 1, isActive: true }, counts);
  const inactive = usePlatformCompaniesQuery({ pageSize: 1, isActive: false }, counts);
  const { companies, total, totalPages } = list.currentData ?? {};
  // An edit can remove the last search match on this page. Use the refreshed server total.
  if (directory && !waiting && !list.isFetching && !list.isError && page > Math.max(1, totalPages)) {
    setPage(Math.max(1, totalPages));
  }
  return <>
    {!directory && <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Metric label="Registered companies" icon={Building2} query={list} tone="bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]" />
      <Metric label="Active companies" icon={CheckCircle2} query={active} tone="bg-[var(--color-success-bg)] text-[var(--color-success)]" />
      <Metric label="Inactive companies" icon={CirclePause} query={inactive} tone="bg-[var(--color-danger-bg)] text-[var(--color-danger)]" />
      <Metric label="Total users across companies" icon={Users} tone="bg-[var(--color-info-bg)] text-[var(--color-info)]" />
    </dl>}
    <section className="workspace-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="directory-title">{!directory ? "Recent company registrations" : draft ? "Search results" : "All companies"}</h2>
        {directory && canCreate && <button type="button" className={action}
          onClick={() => { setNotice(""); setCreating(true); }}>Create Company</button>}
      </div>
      {notice && <p role="status" className="mt-3 break-words text-[var(--color-success)]">{notice}</p>}
      {directory && canCreate && creating && <CreateCompanyDialog onClose={() => setCreating(false)}
        onCreated={company => {
          setCreating(false);
          setNotice(`${company.name} and its initial Company Admin account were created successfully.`);
        }} />}
      {directory && <div className="mt-4 grid gap-3 text-xs font-semibold text-[var(--color-text-secondary)] sm:grid-cols-2 xl:grid-cols-6">
        <label className="min-w-0 sm:col-span-2">Search companies
          <input type="search" className="form-control w-full" placeholder="Company name or code" maxLength={80}
            value={search} onChange={event => changeSearch(event.target.value)} />
        </label>
        <label className="min-w-0">Status
          <select className="form-control w-full" value={filters.isActive ?? ""}
            onChange={({ target }) => changeFilters({ isActive: target.value === "" ? undefined : target.value === "true" })}>
            <option value="">All Companies</option><option value="true">Active</option><option value="false">Inactive</option>
          </select>
        </label>
        <label className="min-w-0">Sort by
          <select className="form-control w-full" value={filters.sortBy} onChange={event => changeFilters({ sortBy: event.target.value })}>
            {Object.entries(companySortFields).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="min-w-0">Order
          <select className="form-control w-full" value={filters.sortOrder} onChange={event => changeFilters({ sortOrder: event.target.value })}>
            <option value="asc">Ascending</option><option value="desc">Descending</option>
          </select>
        </label>
        <label className="min-w-0">Per page
          <select className="form-control w-full" value={filters.pageSize} onChange={event => changeFilters({ pageSize: Number(event.target.value) })}>
            {[10, 20, 50, 100].map(size => <option key={size}>{size}</option>)}
          </select>
        </label>
        {filtered && <button className={secondary + " justify-self-start"} onClick={() => {
          changeSearch("");
          changeFilters({ isActive: undefined });
        }}>Clear filters</button>}
      </div>}
      {directory && term && !waiting && !list.isError && companies && !list.isFetching &&
        <p role="status" className="mt-4 break-words text-sm text-[var(--color-text-secondary)]">
          <strong>{total} {total === 1 ? "match" : "matches"}</strong> for “{term}”
        </p>}
      {waiting || (term && list.isFetching) ? <p className="mt-4" role="status">Searching companies…</p> :
        list.isError ? <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {list.error?.message || "Could not load companies."} <button className={secondary} onClick={list.refetch}>Retry</button>
      </div> : list.isFetching || !companies ? <p className="mt-4" role="status">Loading companies…</p> :
        !companies.length ? <p className="mt-4" role="status">{page > 1 ? "No companies on this page." :
          filtered ? "No companies match your search or status filter." : "No companies registered yet."}</p> :
        <ul className="mt-3 divide-y divide-[var(--color-border)]">
          {companies.map(company => <li key={company.id || company.code} className="flex flex-wrap items-center gap-3 py-4 text-sm">
            <Building2 className="hidden text-[var(--color-text-secondary)] sm:block" size={20} aria-hidden="true" />
            <div className="min-w-0 flex-1 basis-36 break-words">
              <p className="font-semibold">{company.name}</p>
              <p className="text-xs text-[var(--color-text-secondary)]">{company.code} · {company.timezone}</p>
            </div>
            <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-6">
              <time className="text-xs text-[var(--color-text-secondary)]" dateTime={company.createdAt}>{date.format(new Date(company.createdAt))}</time>
              <span className={`w-20 rounded-full py-1 text-center text-xs font-semibold ${company.isActive
                ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
                : "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>
                {company.isActive ? "Active" : "Inactive"}
              </span>
            </div>
            {directory && <button type="button" className={secondary} aria-label={`Details for ${company.name}`}
              onClick={() => setSelectedId(company.id ?? "")}>Details</button>}
            {directory && canEdit && <button type="button" className={secondary} aria-label={`Edit ${company.name}`}
              onClick={() => { setNotice(""); setEditId(company.id ?? ""); }}>Edit</button>}
            {directory && canEdit && typeof company.isActive === "boolean" && <button type="button"
              className={secondary + (company.isActive ? " text-[var(--color-danger)]" : " text-[var(--color-success)]")}
              aria-label={`${company.isActive ? "Deactivate" : "Activate"} ${company.name}`}
              onClick={() => { setNotice(""); setStatusTarget(company); }}>
              {company.isActive ? "Deactivate" : "Activate"}
            </button>}
          </li>)}
        </ul>}
      {directory && !waiting && !list.isFetching && !list.isError && companies && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <button className={secondary} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span role="status">{total} {total === 1 ? "company" : "companies"}{totalPages > 0 && ` · Page ${page} of ${totalPages}`}</span>
        <button className={secondary} disabled={!(page < totalPages)} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
      {directory && selectedId !== null && <CompanyDetailsDialog id={selectedId} onClose={() => setSelectedId(null)} />}
      {directory && canEdit && statusTarget && <CompanyStatusDialog company={statusTarget}
        onClose={() => setStatusTarget(null)}
        onUpdated={company => {
          setStatusTarget(null);
          setNotice(`${company.name} was ${company.isActive ? "activated" : "deactivated"} successfully.`);
          if (filters.isActive === statusTarget.isActive && page > 1 && page === totalPages && companies?.length === 1) {
            setPage(page - 1);
          }
        }} />}
      {directory && canEdit && editId !== null && <CompanyDetailsDialog id={editId} onClose={() => setEditId(null)}
        onSaved={company => {
          setEditId(null);
          setNotice(`${company.name} was updated successfully.`);
        }} />}
    </section>
  </>;
}

export default function PlatformDashboard({ directory = false }) {
  const { role } = useWorkspace();
  const canView = hasPermission(role, PLATFORM_PERMISSIONS.COMPANIES_VIEW);
  return <div className="space-y-5 text-[var(--color-text-primary)]">
      <PageHeader icon={ShieldCheck} section="PayFlow · Platform Admin" title={directory ? "Company directory" : "Platform Dashboard"}
        description={directory ? "Search and manage registered companies." : "Platform overview"} />
      {canView && <Companies key={String(directory)} directory={directory}
        canEdit={hasPermission(role, PLATFORM_PERMISSIONS.COMPANIES_EDIT)}
        canCreate={hasPermission(role, PLATFORM_PERMISSIONS.COMPANIES_CREATE)} />}
  </div>;
}
