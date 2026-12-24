import { useState } from "react";
import { Download, FileText, FolderOpen, Pencil, Save, Trash2, Upload, X } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext";

const categories = [
  "Identity document",
  "Employment document",
  "Education document",
  "Other",
];
const reviewStatuses = ["Awaiting review", "Approved", "Rejected"];

const displayDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatSize = (bytes) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

export default function EmployeeDocumentsCard({ employee, canManageDocuments = false }) {
  const { employeeDocuments, setEmployeeDocuments, addNotification } = useWorkspace();
  const [category, setCategory] = useState(categories[0]);
  const [editingDocument, setEditingDocument] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const documents = employeeDocuments
    .filter((document) => document.employeeId === employee.employeeId)
    .sort((first, second) => String(second.uploadedAt || "").localeCompare(String(first.uploadedAt || "")));

  const upload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setMessage("");
    setError("");
    if (!file) return;
    if (!/^(application\/pdf|image\/(png|jpeg|webp))$/.test(file.type)) {
      setError("Upload a PDF, PNG, JPG, or WebP file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Each document must be 1 MB or smaller in this demo workspace.");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => setError("Could not read this file. Please try again.");
    reader.onload = () => {
      const document = {
        id: `DOC-${employee.employeeId}-${Date.now()}`,
        employeeId: employee.employeeId,
        name: file.name,
        category,
        type: file.type,
        size: file.size,
        dataUrl: reader.result,
        uploadedAt: new Date().toISOString(),
        reviewStatus: "Awaiting review",
      };
      setEmployeeDocuments((current) => [document, ...current]);
      addNotification(
        employee.employeeId,
        canManageDocuments ? "Employee document added" : "Document uploaded",
        `${file.name} was added to your documents.`,
        "success",
      );
      setMessage(`${file.name} uploaded.`);
    };
    reader.readAsDataURL(file);
  };

  const startEditing = (document) => {
    setEditingDocument(document.id);
    setEditForm({
      name: document.name,
      category: document.category || "Other",
      reviewStatus: document.reviewStatus || "Awaiting review",
    });
    setMessage("");
    setError("");
  };

  const saveEdit = (event) => {
    event.preventDefault();
    const name = editForm.name.trim();
    if (!name) {
      setError("Document name is required.");
      return;
    }

    setEmployeeDocuments((current) => current.map((document) =>
      document.id === editingDocument && document.employeeId === employee.employeeId
        ? { ...document, ...editForm, name }
        : document,
    ));
    addNotification(employee.employeeId, "Employee document updated", `${name} was updated.`, "info");
    setMessage(`${name} updated.`);
    setEditingDocument(null);
    setEditForm(null);
    setError("");
  };

  const remove = (document) => {
    if (!window.confirm(`Delete ${document.name}? This cannot be undone.`)) return;

    setEmployeeDocuments((current) => current.filter((item) =>
      !(item.id === document.id && item.employeeId === employee.employeeId),
    ));
    addNotification(employee.employeeId, "Employee document deleted", `${document.name} was removed.`, "warning");
    setMessage(`${document.name} deleted.`);
    setEditingDocument(null);
    setEditForm(null);
    setError("");
  };

  return (
    <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]">
            <FolderOpen size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
              {canManageDocuments ? "Employee documents" : "My documents"}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              {canManageDocuments ? `Manage documents for ${employee.name}` : "Upload and access your personal files"}
            </p>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <select
            aria-label="Document category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="col-span-2 w-full min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-2 text-[10px] font-semibold text-[var(--color-text-secondary)] sm:col-span-1 sm:w-auto"
          >
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <label className="col-span-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 py-2.5 text-xs font-bold text-white sm:col-span-1 sm:w-auto">
            <Upload size={13} />
            Add document
            <input
              type="file"
              accept="application/pdf,image/png,image/jpeg,image/webp"
              onChange={upload}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <p className="mb-3 text-[10px] text-[var(--color-text-muted)]">
        PDF or image files up to 1 MB each are stored in this browser workspace.
      </p>
      {error && <p role="alert" className="mb-3 rounded-lg bg-[var(--color-danger-bg)] px-3 py-2 text-xs text-[var(--color-danger)]">{error}</p>}
      {message && <p role="status" className="mb-3 text-xs text-[var(--color-success)]">{message}</p>}

      {documents.length ? (
        <div className="space-y-2">
          {documents.map((document) => (
            <div key={document.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] text-[var(--color-accent-dark)]">
                    <FileText size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">{document.name}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                      {document.category || "Other"} · {formatSize(document.size || 0)} · {displayDate(document.uploadedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--color-warning-bg)] px-2.5 py-1 text-[9px] font-bold text-[var(--color-warning)]">
                    {document.reviewStatus || "Awaiting review"}
                  </span>
                  {document.dataUrl && (
                    <a href={document.dataUrl} download={document.name} aria-label={`Download ${document.name}`} className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)]">
                      <Download size={15} />
                    </a>
                  )}
                  {canManageDocuments && (
                    <>
                      <button type="button" onClick={() => startEditing(document)} aria-label={`Edit ${document.name}`} className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)]">
                        <Pencil size={15} />
                      </button>
                      <button type="button" onClick={() => remove(document)} aria-label={`Delete ${document.name}`} className="rounded-lg p-2 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]">
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                  {!canManageDocuments && (
                    <button type="button" onClick={() => remove(document)} aria-label={`Remove ${document.name}`} className="rounded-lg p-2 text-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]">
                      <X size={15} />
                    </button>
                  )}
                </div>
              </div>

              {canManageDocuments && editingDocument === document.id && editForm && (
                <form onSubmit={saveEdit} className="mt-3 grid gap-3 border-t border-[var(--color-border)] pt-3 sm:grid-cols-2">
                  <label className="text-[10px] font-semibold text-[var(--color-text-secondary)]">
                    Document name
                    <input
                      value={editForm.name}
                      onChange={(event) => setEditForm((current) => ({ ...current, name: event.target.value }))}
                      maxLength={120}
                      required
                      className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]"
                    />
                  </label>
                  <label className="text-[10px] font-semibold text-[var(--color-text-secondary)]">
                    Category
                    <select
                      value={editForm.category}
                      onChange={(event) => setEditForm((current) => ({ ...current, category: event.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]"
                    >
                      {categories.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <label className="text-[10px] font-semibold text-[var(--color-text-secondary)]">
                    Review status
                    <select
                      value={editForm.reviewStatus}
                      onChange={(event) => setEditForm((current) => ({ ...current, reviewStatus: event.target.value }))}
                      className="mt-1.5 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent-dark)]"
                    >
                      {reviewStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </label>
                  <div className="flex items-end justify-end gap-2">
                    <button type="button" onClick={() => { setEditingDocument(null); setEditForm(null); setError(""); }} className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                      Cancel
                    </button>
                    <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-white">
                      <Save size={13} />
                      Save
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">
          No documents have been uploaded for this employee.
        </p>
      )}
    </section>
  );
}
