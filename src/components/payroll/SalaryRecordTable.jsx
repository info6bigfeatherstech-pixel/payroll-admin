import { IndianRupee } from "lucide-react";

const SalaryRecordTable = ({ records }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700";
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-card overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">
          Employee Salary Details
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Monthly salary breakdown for each employee.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4 font-medium">Employee</th>
              <th className="px-5 py-4 font-medium">Department</th>
              <th className="px-5 py-4 font-medium">Basic Salary</th>
              <th className="px-5 py-4 font-medium">Allowances</th>
              <th className="px-5 py-4 font-medium">Deductions</th>
              <th className="px-5 py-4 font-medium">Net Salary</th>
              <th className="px-5 py-4 font-medium">Payment Date</th>
              <th className="px-5 py-4 font-medium">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {records.length > 0 ? (
              records.map((record) => (
                <tr
                  key={record.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">
                      {record.employeeName}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {record.employeeId}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {record.department}
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {formatCurrency(record.basicSalary)}
                  </td>

                  <td className="px-5 py-4 text-green-600">
                    {formatCurrency(record.allowances)}
                  </td>

                  <td className="px-5 py-4 text-red-600">
                    {formatCurrency(record.deductions)}
                  </td>

                  <td className="px-5 py-4 font-semibold text-gray-800">
                    {formatCurrency(record.netSalary)}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {record.paymentDate || "Not Paid"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                        record.status
                      )}`}
                    >
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="px-5 py-12 text-center">
                  <IndianRupee
                    size={32}
                    className="mx-auto text-gray-300 mb-2"
                  />
                  <p className="text-gray-500 font-medium">
                    No salary records found.
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Try selecting another month or year.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 border-t border-gray-100 text-sm text-gray-500">
        Showing {records.length} employee records
      </div>
    </div>
  );
};

export default SalaryRecordTable;