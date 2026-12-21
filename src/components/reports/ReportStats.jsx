import {
  Users,
  UserCheck,
  CalendarDays,
  Wallet,
} from "lucide-react";

const ReportStats = ({ summary }) => {
  const stats = [
    {
      title: "Total Employees",
      value: summary.totalEmployees,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Present Today",
      value: summary.presentToday,
      icon: UserCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Leave Requests",
      value: summary.leaveRequests,
      icon: CalendarDays,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Payroll Processed",
      value: summary.payrollProcessed,
      icon: Wallet,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h3 className="text-2xl font-bold text-gray-800 mt-2">
                  {item.value}
                </h3>
              </div>

              <div className={`p-3 rounded-xl ${item.color}`}>
                <Icon size={23} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReportStats;