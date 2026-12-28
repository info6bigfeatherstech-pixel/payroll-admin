import { Building2, Pencil, Trash2 } from "lucide-react";

function DepartmentTable({ departments, canEdit, canDelete, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)]">
            <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
              Department
            </th>
            <th className="px-5 py-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
              Status
            </th>
            <th className="px-5 py-4 text-right text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {departments.map((department) => (
            <tr key={department.id} className="transition-colors hover:bg-[var(--color-surface-hover)]">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
                    <Building2 size={18} />
                  </span>
                  <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {department.name} ({department.code})
                  </span>
                </div>
              </td>
              <td className="px-5 py-4">
                <span className="inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  {department.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-5 py-4">
                <div className="flex justify-end gap-1.5">
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onEdit(department)}
                      aria-label={`Edit ${department.name}`}
                      className="rounded-lg p-2 text-[var(--color-info)] transition hover:bg-[var(--color-info-bg)]"
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (canDelete) onDelete(department);
                    }}
                    disabled={!canDelete || !department.isActive}
                    aria-label={`Deactivate ${department.name}`}
                    title={!department.isActive ? "Already inactive" : canDelete ? "Deactivate department" : "You do not have permission to deactivate departments"}
                    className="rounded-lg p-2 text-[var(--color-danger)] transition hover:bg-[var(--color-danger-bg)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DepartmentTable;
