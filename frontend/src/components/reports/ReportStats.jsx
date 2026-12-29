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
      color: "bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]",
    },
    {
      title: "Present Today",
      value: summary.presentToday,
      icon: UserCheck,
      color: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
    },
    {
      title: "Leave Requests",
      value: summary.leaveRequests,
      icon: CalendarDays,
      color: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
    },
    {
      title: "Payroll Processed",
      value: summary.payrollProcessed,
      icon: Wallet,
      color: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
    },
  ];

  return (
    <div className="stats-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md hover:shadow-black/[0.04]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="stat-label text-sm font-medium text-[var(--color-text-secondary)]">{item.title}</p>
                <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--color-text-primary)]">
                  {item.value}
                </h3>
              </div>

              <div className={`lg:hidden rounded-xl p-2.5 transition-transform duration-300 group-hover:scale-105 ${item.color}`}>
                <Icon size={19} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReportStats;
