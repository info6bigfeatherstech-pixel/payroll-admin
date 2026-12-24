import {
  CalendarDays,
  ChevronDown,
  Filter,
} from "lucide-react";

const SalaryRecordFilters = ({
  selectedMonth,
  setSelectedMonth,
  selectedYear,
  setSelectedYear,
}) => {
  const months = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  const years = ["2025", "2026", "2027"];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

        {/* Heading */}
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Salary Records
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              View and filter employee salary history month-wise.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row">

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">

            <Filter size={16} className="shrink-0 text-slate-400" />

            <span className="whitespace-nowrap text-xs font-semibold text-slate-500">
              Month
            </span>

            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-11 w-full appearance-none bg-transparent pl-1 pr-7 text-sm font-semibold text-slate-700 outline-none sm:w-32"
              >
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">

            <CalendarDays size={16} className="shrink-0 text-slate-400" />

            <span className="text-xs font-semibold text-slate-500">
              Year
            </span>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="h-11 w-full appearance-none bg-transparent pl-1 pr-7 text-sm font-semibold text-slate-700 outline-none sm:w-20"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default SalaryRecordFilters;