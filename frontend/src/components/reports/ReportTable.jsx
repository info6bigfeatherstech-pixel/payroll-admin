import {
  FileSpreadsheet,
  Download,
} from "lucide-react";
import { REPORT_COLUMNS, REPORT_TITLES } from "../../data/reportSchemas";

const ReportTable = ({ reportType, data, onExport, columnsOverride, titleOverride }) => {
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getStatusStyle = (status) => {
    switch (status) {
      case "Paid":
      case "Approved":
      case "Present":
      case "Submitted":
        return "bg-[var(--color-success-bg)] text-[var(--color-success)]";
      case "Processed":
        return "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]";
      case "Pending":
      case "Late":
      case "Not submitted":
        return "bg-[var(--color-warning-bg)] text-[var(--color-warning)]";
      case "Rejected":
      case "Absent":
        return "bg-[var(--color-danger-bg)] text-[var(--color-danger)]";
      case "On Leave":
        return "bg-[var(--color-info-bg)] text-[var(--color-info)]";
      default:
        return "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]";
    }
  };

  const allColumns = REPORT_COLUMNS[reportType] || REPORT_COLUMNS.attendance;
  const selectedKeys = new Set(columnsOverride || []);
  const filteredColumns = columnsOverride?.length
    ? allColumns.filter((column) => selectedKeys.has(column.key))
    : [];
  const selectedColumns = filteredColumns.length ? filteredColumns : allColumns;

  const renderValue = (key, value) => {
    if (
      ["basicSalary", "allowances", "grossSalary", "deductions", "netSalary"].includes(key)
    ) {
      return formatCurrency(value);
    }

    if (key === "status" || key === "reportStatus") {
      return (
        <span
          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(value)}`}
        >
          {value}
        </span>
      );
    }

    if (key === "workSummary" || key === "pendingWork") {
      return <span className="block min-w-[220px] max-w-[360px] whitespace-normal leading-5">{value ?? "—"}</span>;
    }

    return value ?? "-";
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]">
            <FileSpreadsheet size={19} />
          </div>

          <div>
            <h3 className="font-bold text-[var(--color-text-primary)]">
              {titleOverride || REPORT_TITLES[reportType]}
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              {data.length} records found
            </p>
          </div>
        </div>

        <button
          onClick={onExport}
          disabled={!data.length}
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]">
            <tr>
              {selectedColumns.map((column) => (
                <th
                  key={column.key}
                  className="whitespace-nowrap px-5 py-4 text-[10px] font-bold uppercase tracking-[0.12em]"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {data.length > 0 ? (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors odd:bg-[var(--color-surface)] even:bg-[var(--color-surface-secondary)]/35 hover:bg-[var(--color-surface-hover)]"
                >
                  {selectedColumns.map((column) => (
                    <td
                      key={column.key}
                      className="whitespace-nowrap px-5 py-3.5 text-sm text-[var(--color-text-secondary)]"
                    >
                      {renderValue(column.key, row[column.key])}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={selectedColumns.length}
                  className="px-5 py-14 text-center text-sm text-[var(--color-text-muted)]"
                >
                  No report records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ReportTable;
