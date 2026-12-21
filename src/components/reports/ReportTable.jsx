import {
  FileSpreadsheet,
  Download,
} from "lucide-react";

const ReportTable = ({ reportType, data, onExport }) => {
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
        return "bg-green-100 text-green-700";
      case "Processed":
        return "bg-blue-100 text-blue-700";
      case "Pending":
        return "bg-orange-100 text-orange-700";
      case "Rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const columns = {
    attendance: [
      { key: "employeeId", label: "Employee ID" },
      { key: "name", label: "Employee Name" },
      { key: "department", label: "Department" },
      { key: "present", label: "Present" },
      { key: "absent", label: "Absent" },
      { key: "late", label: "Late" },
      { key: "onLeave", label: "On Leave" },
    ],
    payroll: [
      { key: "employeeId", label: "Employee ID" },
      { key: "name", label: "Employee Name" },
      { key: "department", label: "Department" },
      { key: "grossSalary", label: "Gross Salary" },
      { key: "deductions", label: "Deductions" },
      { key: "netSalary", label: "Net Salary" },
      { key: "status", label: "Status" },
    ],
    leave: [
      { key: "employeeId", label: "Employee ID" },
      { key: "name", label: "Employee Name" },
      { key: "department", label: "Department" },
      { key: "leaveType", label: "Leave Type" },
      { key: "days", label: "Days" },
      { key: "status", label: "Status" },
    ],
  };

  const currentColumns = columns[reportType] || columns.attendance;

  const reportTitles = {
    attendance: "Attendance Report",
    payroll: "Payroll Report",
    leave: "Leave Report",
  };

  const renderValue = (key, value) => {
    if (
      ["grossSalary", "deductions", "netSalary"].includes(key)
    ) {
      return formatCurrency(value);
    }

    if (key === "status") {
      return (
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(value)}`}
        >
          {value}
        </span>
      );
    }

    return value ?? "-";
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <FileSpreadsheet size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800">
              {reportTitles[reportType]}
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              {data.length} records found
            </p>
          </div>
        </div>

        <button
          onClick={onExport}
          disabled={!data.length}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition disabled:opacity-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              {currentColumns.map((column) => (
                <th
                  key={column.key}
                  className="px-5 py-4 font-semibold whitespace-nowrap"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {data.length > 0 ? (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50 transition"
                >
                  {currentColumns.map((column) => (
                    <td
                      key={column.key}
                      className="px-5 py-4 text-gray-700 whitespace-nowrap"
                    >
                      {renderValue(column.key, row[column.key])}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={currentColumns.length}
                  className="text-center py-10 text-gray-500"
                >
                  No report records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportTable;