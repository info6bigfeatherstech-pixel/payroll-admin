import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Building2, ChevronLeft, ChevronRight, Plus, Trash2, UsersRound, X } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, hasPermission } from "../auth/permissions";
import {
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
  useGetDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useUpdateDepartmentMutation,
} from "../services/departmentApi";
import { getApiErrorMessage } from "../utils/apiError";
import DirectoryDialog, { action } from "../components/DirectoryDialog";
import DepartmentForm from "../components/departments/DepartmentForm";
import DepartmentTable from "../components/departments/DepartmentTable";

const DEPARTMENT_PAGE_SIZE = 20;

function Departments() {
  const { role } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.EMPLOYEES_CREATE);
  const canEdit = hasPermission(role, PERMISSIONS.EMPLOYEES_EDIT);
  const canDelete = hasPermission(role, PERMISSIONS.EMPLOYEES_DELETE);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteDepartment, setDeleteDepartment] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [feedback, setFeedback] = useState("");

  const {
    data: departmentResponse,
    error,
    isError,
    isFetching,
    isLoading,
    refetch,
  } = useGetDepartmentsQuery({ page, pageSize: DEPARTMENT_PAGE_SIZE });
  const detail = useGetDepartmentByIdQuery(editingId, {
    skip: !showForm || !editingId,
    refetchOnMountOrArgChange: true,
  });
  const department = detail.currentData?.data;
  const loadingDetail = detail.isFetching || detail.isUninitialized;
  const [createDepartment, createState] = useCreateDepartmentMutation();
  const [updateDepartment, updateState] = useUpdateDepartmentMutation();
  const [removeDepartment, deleteState] = useDeleteDepartmentMutation();

  const departments = departmentResponse?.data ?? [];
  const pagination = departmentResponse?.meta;
  const activeCount = departments.filter((department) => department.isActive).length;

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleSaveDepartment = async (formData) => {
    if (editingId) {
      await updateDepartment({ id: editingId, body: formData }).unwrap();
      setFeedback("Department updated.");
    } else {
      await createDepartment(formData).unwrap();
      setPage(1);
      setFeedback("Department added.");
    }
    closeForm();
  };

  const handleDeleteDepartment = async () => {
    if (!deleteDepartment || deleteState.isLoading) return;
    setDeleteError("");
    try {
      await removeDepartment(deleteDepartment.id).unwrap();
      setDeleteDepartment(null);
      setPage(1);
      setFeedback("Department deactivated.");
    } catch (deleteFailure) {
      setDeleteError(getApiErrorMessage(deleteFailure, "Unable to deactivate the department. Please try again."));
    }
  };

  return (
    <div className="space-y-4 sm:space-y-8">
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 top-20 z-[100] rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-success)] shadow-lg"
        >
          {feedback}
        </div>
      )}

      <section className="relative overflow-hidden rounded-[26px] border border-[var(--color-border)] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-surface-secondary)] to-[var(--color-accent-light)] p-4 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent)]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-[var(--color-text-secondary)]">
              <Building2 size={14} />
              WORKFORCE MANAGEMENT
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Departments
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Manage department names, codes and active status.
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)]"
            >
              <Plus size={18} />
              Add Department
            </button>
          )}
        </div>
      </section>

      <section className="stats-grid grid grid-cols-2 gap-2 sm:gap-4">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-5">
          <span className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <Building2 size={19} />
          </span>
          <p className="stat-label mt-2 text-xs font-medium sm:mt-4 sm:text-sm text-[var(--color-text-secondary)]">Total departments</p>
          <p className="stat-value mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">
            {pagination?.total ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-5">
          <span className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
            <UsersRound size={19} />
          </span>
          <p className="stat-label mt-2 text-xs font-medium sm:mt-4 sm:text-sm text-[var(--color-text-secondary)]" title="Active departments on this page">Active departments<span className="lg:hidden"> on this page</span></p>
          <p className="stat-value mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">
            {activeCount}
          </p>
          <p className="stat-detail hidden">On this page</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
              Department Directory
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Edit a department to change its details or reactivate it.
            </p>
          </div>
          {isFetching && !isLoading && (
            <span role="status" className="text-xs text-[var(--color-text-muted)]">
              Refreshing departments…
            </span>
          )}
        </div>

        {isError && (
          <div role="alert" className="m-5 rounded-xl border border-[var(--color-danger)]/20 bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
            <span>{getApiErrorMessage(error, "Could not load departments.")}</span>
            <button type="button" onClick={refetch} className="ml-3 font-semibold underline">
              Retry
            </button>
          </div>
        )}

        {isLoading ? (
          <div role="status" className="px-5 py-16 text-center text-sm text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent-dark)]" />
              Loading departments…
            </span>
          </div>
        ) : departments.length > 0 ? (
          <DepartmentTable
            departments={departments}
            canEdit={canEdit}
            canDelete={canDelete}
            onEdit={(department) => {
              setEditingId(department.id);
              setShowForm(true);
            }}
            onDelete={(department) => {
              setDeleteError("");
              setDeleteDepartment(department);
            }}
          />
        ) : !isError ? (
          <div className="px-5 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)]">
              <Building2 size={24} />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--color-text-primary)]">
              No departments yet
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Add a department to make it available for employee assignments.
            </p>
          </div>
        ) : null}

        {pagination?.totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4">
            <p className="text-xs text-[var(--color-text-muted)]">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                aria-label="Previous department page"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                disabled={page >= pagination.totalPages || isFetching}
                aria-label="Next department page"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {showForm && (
        createPortal(
          editingId && (loadingDetail || detail.isError || department?.id !== editingId) ? (
            <DirectoryDialog title="Edit Department" section="Organization" icon={Building2} onClose={closeForm}>
              <div className="dialog-content space-y-4">
                {loadingDetail ? <p role="status">Loading department details...</p> : <>
                  <p role="alert">{getApiErrorMessage(detail.error, "Unable to load department details.")}</p>
                  <button type="button" className={action} onClick={detail.refetch}>Retry</button>
                </>}
              </div>
            </DirectoryDialog>
          ) : <DepartmentForm
            key={editingId ?? "new"}
            department={editingId ? department : null}
            isSubmitting={createState.isLoading || updateState.isLoading}
            onClose={closeForm}
            onSave={handleSaveDepartment}
          />,
          document.body,
        )
      )}

      {canDelete && deleteDepartment && createPortal(
        <div className="fixed inset-0 z-[100000] flex min-h-screen items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-xl">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-department-title"
            className="w-full max-w-md rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 id="delete-department-title" className="text-lg font-semibold text-[var(--color-text-primary)]">
                Deactivate Department
              </h3>
              <button
                type="button"
                onClick={() => setDeleteDepartment(null)}
                disabled={deleteState.isLoading}
                aria-label="Close deactivation dialog"
                className="rounded-xl p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)]"
              >
                <X size={19} />
              </button>
            </div>
            <p className="mt-5 text-sm leading-6 text-[var(--color-text-secondary)]">
              Deactivate <strong>{deleteDepartment.name}</strong>? It will no longer appear in department options for new assignments.
            </p>
            {deleteError && (
              <p role="alert" className="mt-4 rounded-xl bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger)]">
                {deleteError}
              </p>
            )}
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteDepartment(null)}
                disabled={deleteState.isLoading}
                className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-secondary)] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteDepartment}
                disabled={deleteState.isLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-danger)] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleteState.isLoading ? "Deactivating…" : <><Trash2 size={15} /> Deactivate Department</>}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </div>
  );
}

export default Departments;
