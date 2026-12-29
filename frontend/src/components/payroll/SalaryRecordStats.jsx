import {
  Wallet,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ReceiptText,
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
      color: "blue",
      description: "Total salary for selected period",
    },
    {
      title: "Paid Salary",
      value: totalPaid,
      icon: CheckCircle,
      color: "green",
      description: `${paidRecords.length} payments completed`,
    },
    {
      title: "Pending Payments",
      value: pendingRecords.length,
      icon: Clock,
      color: "orange",
      description: "Awaiting payment",
      isCount: true,
    },
    {
      title: "Processing Payments",
      value: processingRecords.length,
      icon: ReceiptText,
      color: "purple",
      description: "Currently being processed",
      isCount: true,
    },
  ];

  const styles = {
    blue: {
      icon: "bg-blue-50 text-blue-600",
      glow: "bg-blue-500/5",
      accent: "bg-blue-500",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600",
      glow: "bg-emerald-500/5",
      accent: "bg-emerald-500",
    },
    orange: {
      icon: "bg-orange-50 text-orange-600",
      glow: "bg-orange-500/5",
      accent: "bg-orange-500",
    },
    purple: {
      icon: "bg-purple-50 text-purple-600",
      glow: "bg-purple-500/5",
      accent: "bg-purple-500",
    },
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="stats-grid grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        const style = styles[stat.color];

        return (
          <div
            key={stat.title}
            className="group relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-border-hover)] hover:shadow-md"
          >
            <div
              className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.glow} blur-2xl`}
            />

            <div className="lg:hidden relative flex items-start justify-between">
              <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon size={20} strokeWidth={2} />
              </div>

              <div className="rounded-lg bg-slate-50 p-2 text-slate-400 transition-colors group-hover:text-slate-600">
                <ArrowUpRight size={17} />
              </div>
            </div>

            <div className="stat-content relative mt-4">
              <p className="stat-label text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <h3 className="mt-1.5 break-words text-xl font-semibold tracking-tight text-[var(--color-text-primary)] sm:text-2xl">
                {stat.isCount
                  ? stat.value
                  : formatCurrency(stat.value)}
              </h3>

              <p className="stat-detail mt-2 text-xs font-medium text-slate-400">
                {stat.description}
              </p>
            </div>

            <div
              className={`absolute bottom-0 left-0 h-[3px] w-0 ${style.accent} transition-all duration-300 group-hover:w-full`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default SalaryRecordStats;
