import {
  Wallet,
  CheckCircle,
  Clock,
  IndianRupee,
} from "lucide-react";

const SalaryRecordStats = ({ records }) => {
  const totalSalary = records.reduce(
    (total, record) => total + record.netSalary,
    0
  );

  const paidRecords = records.filter(
    (record) => record.status === "Paid"
  );

  const pendingRecords = records.filter(
    (record) => record.status === "Pending"
  );

  const processingRecords = records.filter(
    (record) => record.status === "Processing"
  );

  const totalPaid = paidRecords.reduce(
    (total, record) => total + record.netSalary,
    0
  );

  const stats = [
    {
      title: "Total Net Salary",
      value: totalSalary,
      icon: Wallet,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Paid Salary",
      value: totalPaid,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Payments",
      value: pendingRecords.length,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
      isCount: true,
    },
    {
      title: "Processing Payments",
      value: processingRecords.length,
      icon: IndianRupee,
      color: "bg-purple-100 text-purple-600",
      isCount: true,
    },
  ];

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-card"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-800">
                  {stat.isCount
                    ? stat.value
                    : formatCurrency(stat.value)}
                </h3>
              </div>

              <div className={`rounded-lg p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SalaryRecordStats;