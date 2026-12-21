import {
  Wallet,
  Users,
  CheckCircle,
  Clock,
} from "lucide-react";

function PayrollStats({ records }) {
  const totalPayroll = records.reduce(
    (sum, item) => sum + item.netSalary,
    0
  );

  const paidRecords = records.filter(
    (item) => item.status === "Paid"
  );

  const pendingRecords = records.filter(
    (item) => item.status === "Pending"
  );

  const paidAmount = paidRecords.reduce(
    (sum, item) => sum + item.netSalary,
    0
  );

  const pendingAmount = pendingRecords.reduce(
    (sum, item) => sum + item.netSalary,
    0
  );

  const stats = [
    {
      title: "Total Payroll",
      value: totalPayroll,
      icon: Wallet,
      color: "blue",
    },
    {
      title: "Total Employees",
      value: records.length,
      icon: Users,
      color: "purple",
    },
    {
      title: "Paid Amount",
      value: paidAmount,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Pending Amount",
      value: pendingAmount,
      icon: Clock,
      color: "orange",
    },
  ];

  const colors = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN")}`;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-100 bg-white p-5 shadow-card"
          >
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${colors[stat.color]}`}>
              <Icon size={22} />
            </div>

            <p className="mt-4 text-sm text-slate-500">
              {stat.title}
            </p>

            <h3 className="mt-1 text-2xl font-bold text-slate-800">
              {stat.title.includes("Employees")
                ? stat.value
                : formatCurrency(stat.value)}
            </h3>

          </div>
        );
      })}

    </div>
  );
}

export default PayrollStats;