import { useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  HeartPulse,
  IdCard,
  Mail,
  MapPin,
  Phone,
  Wallet,
  UserRound,
  X,
} from "lucide-react";
import { salaryRecords } from "../../data/salaryRecordData";
import { useWorkspace } from "../../context/WorkspaceContext";

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const attendanceDotStyles = {
  Present: "bg-emerald-500",
  Late: "bg-amber-500",
  Absent: "bg-rose-500",
  "On Leave": "bg-blue-500",
  Leave: "bg-slate-400",
};
const attendanceCardStyles = {
  Present: "border-emerald-200 bg-emerald-100 text-emerald-800",
  Late: "border-amber-200 bg-amber-100 text-amber-800",
  Absent: "border-rose-200 bg-rose-100 text-rose-800",
  "On Leave": "border-blue-200 bg-blue-100 text-blue-800",
  Leave: "border-blue-200 bg-blue-100 text-blue-800",
};
const attendanceCellStyles = {
  Present: "border-emerald-200 bg-emerald-100 text-emerald-800",
  Late: "border-amber-200 bg-amber-100 text-amber-800",
  Absent: "border-rose-200 bg-rose-100 text-rose-800",
  "On Leave": "border-blue-200 bg-blue-100 text-blue-800",
  Leave: "border-blue-200 bg-blue-100 text-blue-800",
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not provided";

function EmployeeProfileDetails({ employee, documents }) {
  const details = [
    {
      title: "Personal and contact details",
      icon: UserRound,
      fields: [
        { label: "Email", value: employee.email, icon: Mail },
        { label: "Phone", value: employee.phone, icon: Phone },
        { label: "Date of birth", value: formatDate(employee.dateOfBirth), icon: CalendarDays },
        { label: "Address", value: employee.address, icon: MapPin },
        { label: "Blood group", value: employee.bloodGroup, icon: HeartPulse },
      ],
    },
    {
      title: "Emergency contact",
      icon: HeartPulse,
      fields: [
        { label: "Name", value: employee.emergencyContactName },
        { label: "Relationship", value: employee.emergencyContactRelation },
        { label: "Phone", value: employee.emergencyContactPhone, icon: Phone },
      ],
    },
    {
      title: "Employment details",
      icon: BriefcaseBusiness,
      fields: [
        { label: "Employee ID", value: employee.employeeId, icon: IdCard },
        { label: "Department", value: employee.department },
        { label: "Designation", value: employee.designation },
        { label: "Employment type", value: employee.employmentType },
        { label: "Joining date", value: formatDate(employee.joiningDate), icon: CalendarDays },
        { label: "Manager", value: employee.managerName || employee.manager },
        { label: "Work location", value: employee.workLocation || employee.location, icon: MapPin },
        { label: "Status", value: employee.status },
      ],
    },
  ];

  return (
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:p-4">
      {details.map((section) => {
        const SectionIcon = section.icon;
        return (
          <section
            key={section.title}
            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5"
          >
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]">
              <SectionIcon size={16} className="text-[var(--color-accent-dark)]" />
              {section.title}
            </h3>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {section.fields.map((field) => {
                const FieldIcon = field.icon;
                return (
                  <div
                    key={field.label}
                    className="min-w-0 rounded-xl bg-[var(--color-surface-secondary)] px-3 py-3"
                  >
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                      {FieldIcon && <FieldIcon size={12} />}
                      {field.label}
                    </p>
                    <p className="mt-1.5 break-words text-xs font-semibold text-[var(--color-text-primary)]">
                      {field.value || "Not provided"}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]">
          <FolderOpen size={16} className="text-[var(--color-info)]" />
          Employee documents
        </h3>
        {documents.length ? (
          <div className="space-y-2">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface)] text-[var(--color-accent-dark)]">
                    <FileText size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--color-text-primary)]">{document.name}</p>
                    <p className="mt-0.5 text-[10px] text-[var(--color-text-muted)]">
                      {document.category || "Other"}
                      {document.uploadedAt && ` · ${new Date(document.uploadedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--color-warning-bg)] px-2.5 py-1 text-[9px] font-bold text-[var(--color-warning)]">
                    {document.reviewStatus || "Awaiting review"}
                  </span>
                  {document.dataUrl && (
                    <>
                      <a
                        href={document.dataUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${document.name}`}
                        className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)]"
                      >
                        <ExternalLink size={15} />
                      </a>
                      <a
                        href={document.dataUrl}
                        download={document.name}
                        aria-label={`Download ${document.name}`}
                        className="rounded-lg p-2 text-[var(--color-accent-dark)] hover:bg-[var(--color-surface)]"
                      >
                        <Download size={15} />
                      </a>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-[var(--color-surface-secondary)] px-3 py-4 text-xs text-[var(--color-text-muted)]">
            This employee has not uploaded any documents yet.
          </p>
        )}
      </section>
    </div>
  );
}

function shiftMonth(value, offset) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function EmployeeHistoryModal({ employee, onClose, canViewCompensation, canViewProfile }) {
  const { attendance, leaves, employeeDocuments } = useWorkspace();
  const [showProfile, setShowProfile] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [selectedDay, setSelectedDay] = useState(null);
  const documents = employeeDocuments
    .filter((document) => document.employeeId === employee.employeeId)
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
  const [year, month] = selectedMonth.split("-").map(Number);
  const monthStart = `${selectedMonth}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const monthEnd = `${selectedMonth}-${String(lastDay).padStart(2, "0")}`;
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const monthAttendance = attendance.filter((record) =>
    record.employeeId === employee.employeeId &&
    record.date >= monthStart && record.date <= monthEnd
  ).sort((a, b) => a.date.localeCompare(b.date));
  const monthLeaves = leaves.filter((leave) =>
    leave.employeeId === employee.employeeId &&
    leave.fromDate <= monthEnd && leave.toDate >= monthStart
  ).sort((a, b) => a.fromDate.localeCompare(b.fromDate));
  const monthSalary = canViewCompensation
    ? salaryRecords.find((record) =>
        record.employeeId === employee.employeeId &&
        record.year === year && record.month === monthNames[month - 1]
      )
    : null;
  const presentCount = monthAttendance.filter((record) => record.status === "Present").length;
  const lateCount = monthAttendance.filter((record) => record.status === "Late").length;
  const absentCount = monthAttendance.filter((record) => record.status === "Absent").length;
  const attendanceByDay = new Map(
    monthAttendance.map((record) => [Number(record.date.slice(-2)), record]),
  );
  const leaveByDay = new Map();
  monthLeaves.forEach((leave) => {
    const cursor = new Date(`${leave.fromDate}T00:00:00`);
    const leaveEnd = new Date(`${leave.toDate}T00:00:00`);
    while (cursor <= leaveEnd) {
      if (cursor.getFullYear() === year && cursor.getMonth() === month - 1) {
        leaveByDay.set(cursor.getDate(), leave);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  });
  const leaveDayCount = leaveByDay.size;
  const currentMonth = new Date();
  const latestMonth = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;
  const monthLabel = `${monthNames[month - 1]} ${year}`;
  const salaryHistory = canViewCompensation
    ? salaryRecords.filter((record) => record.employeeId === employee.employeeId)
    : [];
  const historyStart = [
    employee.joiningDate,
    ...attendance.filter((record) => record.employeeId === employee.employeeId).map((record) => record.date),
    ...leaves.filter((leave) => leave.employeeId === employee.employeeId).map((leave) => leave.fromDate),
    ...salaryHistory.map((record) => `${record.year}-${String(monthNames.indexOf(record.month) + 1).padStart(2, "0")}-01`),
  ].filter(Boolean).sort()[0]?.slice(0, 7) || latestMonth;
  const monthOptions = [];
  for (let cursor = new Date(`${historyStart}-01T00:00:00`), end = new Date(`${latestMonth}-01T00:00:00`); cursor <= end; cursor.setMonth(cursor.getMonth() + 1)) {
    monthOptions.push(`${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`);
  }
  const moveMonth = (offset) => {
    const nextMonth = shiftMonth(selectedMonth, offset);
    if (monthOptions.includes(nextMonth)) setSelectedMonth(nextMonth);
    setSelectedDay(null);
  };
  const selectedRecord = selectedDay ? attendanceByDay.get(selectedDay) : null;
  const selectedLeave = selectedDay ? leaveByDay.get(selectedDay) : null;
  const selectedDateLabel = selectedDay
    ? new Date(year, month - 1, selectedDay).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })
    : "";
  const monthGridLength = Math.ceil((firstWeekday + lastDay) / 7) * 7;
  const monthGridDays = Array.from({ length: monthGridLength }, (_, index) => {
    const date = new Date(year, month - 1, index - firstWeekday + 1);
    const inSelectedMonth = date.getMonth() === month - 1;
    const day = date.getDate();
    return {
      index,
      day,
      inSelectedMonth,
      record: inSelectedMonth ? attendanceByDay.get(day) : null,
      leave: inSelectedMonth ? leaveByDay.get(day) : null,
    };
  });

  return (
    <div
      className="fixed inset-0 z-[100000] flex min-h-screen w-full items-center justify-center overflow-y-auto bg-[var(--color-overlay)] p-3 backdrop-blur-xl sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="employee-history-title" className="my-auto flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl">
        <header className="relative flex shrink-0 items-center justify-between gap-4 overflow-hidden bg-gradient-to-br from-[var(--color-primary)] to-[#3d3b34] px-4 py-4 text-white sm:px-6">
          <div className="pointer-events-none absolute -right-10 -top-20 h-44 w-44 rounded-full border-[26px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-40 w-40 rounded-full bg-[var(--color-accent)]/10 blur-2xl" />
          <div className="relative flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent)] text-[var(--color-primary)]"><UserRound size={20} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">{showProfile ? "Employee Profile" : "Employee History"}</p>
              <h2 id="employee-history-title" className="mt-1 truncate text-lg font-bold sm:text-xl">{employee.name}</h2>
              <p className="mt-0.5 text-xs text-white/70">{employee.employeeId} - {employee.department}</p>
            </div>
          </div>
          <div className="relative flex shrink-0 items-center gap-2">
            {canViewProfile && (
              <button
                type="button"
                onClick={() => setShowProfile((current) => !current)}
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                {showProfile ? <ArrowLeft size={15} /> : <UserRound size={15} />}
                <span className="hidden sm:inline">{showProfile ? "Back to history" : "View profile"}</span>
                <span className="sm:hidden">{showProfile ? "History" : "Profile"}</span>
              </button>
            )}
            <button type="button" onClick={onClose} aria-label="Close employee history" className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white transition hover:rotate-90 hover:bg-white/20"><X size={19} /></button>
          </div>
        </header>

        {showProfile ? (
          <EmployeeProfileDetails employee={employee} documents={documents} />
        ) : <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:px-4">
            <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-accent-light)] text-[var(--color-accent-dark)]"><CalendarDays size={18} /></div><div><p className="text-sm font-bold text-[var(--color-text-primary)]">Monthly history</p><p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Browse this employee's records by month</p></div></div>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-1">
              <button type="button" disabled={selectedMonth <= monthOptions[0]} onClick={() => moveMonth(-1)} aria-label="Previous month" className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-35"><ChevronLeft size={17} /></button>
              <div className="relative">
                <select value={selectedMonth} onChange={(event) => { setSelectedMonth(event.target.value); setSelectedDay(null); }} aria-label="Select history month" className="appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-3 pr-9 text-sm font-bold text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-accent-dark)] focus:ring-2 focus:ring-[var(--color-accent)]/20">
                  {monthOptions.map((option) => {
                    const [optionYear, optionMonth] = option.split("-").map(Number);
                    return <option key={option} value={option}>{monthNames[optionMonth - 1]} {optionYear}</option>;
                  })}
                </select>
                <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
              </div>
              <button type="button" disabled={selectedMonth >= latestMonth} onClick={() => moveMonth(1)} aria-label="Next month" className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-35"><ChevronRight size={17} /></button>
              <button type="button" disabled={selectedMonth === latestMonth} onClick={() => { setSelectedMonth(latestMonth); setSelectedDay(null); }} className="rounded-lg px-2.5 py-2 text-[10px] font-bold text-[var(--color-accent-dark)] transition hover:bg-[var(--color-surface)] disabled:cursor-default disabled:opacity-40 sm:text-xs">This month</button>
            </div>
          </div>

          <div className={`grid grid-cols-2 gap-2 sm:grid-cols-5 ${canViewCompensation ? "md:grid-cols-6" : ""}`}>
            {[
              { label: "Attendance records", value: monthAttendance.length, tone: "text-[var(--color-text-primary)]" },
              { label: "Present", value: presentCount, tone: "text-[var(--color-success)]" },
              { label: "Late", value: lateCount, tone: "text-[var(--color-warning)]" },
              { label: "Absent", value: absentCount, tone: "text-[var(--color-danger)]" },
              { label: "Leave", value: leaveDayCount, tone: "text-[var(--color-info)]" },
              ...(canViewCompensation ? [{ label: "Net salary", value: monthSalary ? formatCurrency(monthSalary.netSalary) : "—", tone: "text-[var(--color-text-primary)]" }] : []),
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm transition hover:shadow-md">
                <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)] sm:text-[10px]">{item.label}</p>
                <p className={`mt-1.5 text-xl font-bold tracking-tight ${item.tone}`}>{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 grid items-start gap-3 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-3">
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-info-bg)] text-[var(--color-info)]"><CalendarDays size={18} /></div>
                <div><h3 className="text-sm font-bold text-[var(--color-text-primary)]">Attendance calendar</h3>
                <p className="mt-1 text-[10px] text-[var(--color-text-muted)] sm:text-xs">{presentCount} present · {lateCount} late · {absentCount} absent · {leaveDayCount} leave days</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                {["Present", "Late", "Absent", "Leave"].map((status) => (
                  <span key={status} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 ${attendanceCardStyles[status]}`}>
                    <span className={`h-2 w-2 rounded-full ${attendanceDotStyles[status]}`} />
                    {status}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 rounded-xl bg-[var(--color-surface-secondary)]/70 p-1 sm:gap-1.5 sm:p-2">
              {weekDays.map((day) => (
                <div key={day} className="py-2 text-center text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--color-text-muted)] sm:text-[10px]">{day}</div>
              ))}
              {monthGridDays.map(({ index, day, inSelectedMonth, record, leave }) => {
                const rowIndex = Math.floor(index / 7);
                const finalWeek = Math.ceil((firstWeekday + lastDay) / 7) - 1;
                const tooltipVertical = rowIndex < finalWeek ? "top-full mt-2" : "bottom-full mb-2";
                const weekday = index % 7;
                const tooltipHorizontal = weekday < 2 ? "left-0" : weekday > 4 ? "right-0" : "left-1/2 -translate-x-1/2";
                const selected = inSelectedMonth && selectedDay === day;
                const isToday = inSelectedMonth && selectedMonth === latestMonth && day === currentMonth.getDate();
                const cellStatus = leave ? "Leave" : record?.status;
                return (
                  <button
                    type="button"
                    key={`${inSelectedMonth ? "current" : "adjacent"}-${day}-${index}`}
                    disabled={!inSelectedMonth}
                    aria-label={`${monthNames[month - 1]} ${day}${leave ? `, leave ${leave.leaveType}` : record ? `, ${record.status}` : ", no attendance record"}`}
                    onClick={() => setSelectedDay(day)}
                    className="group relative flex aspect-square w-full items-center justify-center rounded-xl outline-none transition focus-visible:ring-2 focus-visible:ring-[var(--color-accent-dark)] disabled:cursor-default"
                  >
                    <span className={`relative flex h-full w-full items-center justify-center rounded-xl border text-[11px] font-semibold transition ${attendanceCellStyles[cellStatus] || "border-transparent bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]"} ${!inSelectedMonth ? "text-[var(--color-text-muted)]/45" : ""} ${selected ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]" : isToday ? "ring-2 ring-offset-1 ring-[var(--color-accent-dark)]/50" : ""}`}>
                      {day}
                    </span>
                    {(record || leave) && <span className={`pointer-events-none absolute ${tooltipVertical} ${tooltipHorizontal} z-30 hidden w-52 rounded-xl border p-3 text-left shadow-xl group-hover:block group-focus-visible:block ${attendanceCardStyles[leave ? "Leave" : record.status] || "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)]"}`}>
                      <span className="flex items-center justify-between gap-2 border-b border-current/15 pb-2 text-xs font-bold"><span>{new Date(year, month - 1, day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span><span>{leave ? "Leave" : record.status}</span></span>
                      {leave && <span className="mt-2 block space-y-1 text-[10px] leading-4"><span className="block"><strong>{leave.leaveType}</strong> - {leave.status}</span><span className="block opacity-80">Reason: {leave.reason || "No reason provided"}</span></span>}
                      {record && !leave && <span className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] leading-4"><span className="opacity-70">Check in</span><strong>{record.checkIn && record.checkIn !== "--" ? record.checkIn : "Not recorded"}</strong><span className="opacity-70">Check out</span><strong>{record.checkOut && record.checkOut !== "--" ? record.checkOut : "Not recorded"}</strong><span className="opacity-70">Hours</span><strong>{record.workingHours && record.workingHours !== "--" ? record.workingHours : "Not recorded"}</strong></span>}
                    </span>}
                  </button>
                );
              })}
            </div>
            {selectedDay && <div className={`mt-4 rounded-xl border p-3.5 ${selectedLeave ? attendanceCardStyles.Leave : selectedRecord ? attendanceCardStyles[selectedRecord.status] || "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-primary)]" : "border-[var(--color-border)] bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)]"}`}>
              <p className="text-xs font-bold">{selectedDateLabel}{selectedLeave ? ` - Leave: ${selectedLeave.leaveType} (${selectedLeave.status})` : selectedRecord ? ` - ${selectedRecord.status}` : " - No attendance record"}</p>
              {selectedLeave && <p className="mt-1 text-[11px]">Reason: {selectedLeave.reason || "No reason provided"}</p>}
              {selectedRecord && !selectedLeave && <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px]"><span>Check in: <strong>{selectedRecord.checkIn && selectedRecord.checkIn !== "--" ? selectedRecord.checkIn : "Not recorded"}</strong></span><span>Check out: <strong>{selectedRecord.checkOut && selectedRecord.checkOut !== "--" ? selectedRecord.checkOut : "Not recorded"}</strong></span><span>Hours: <strong>{selectedRecord.workingHours && selectedRecord.workingHours !== "--" ? selectedRecord.workingHours : "Not recorded"}</strong></span></div>}
            </div>}
            {monthAttendance.length === 0 && <p className="mt-3 text-center text-xs text-[var(--color-text-muted)]">No attendance has been recorded for this employee in {monthLabel}.</p>}
          </section>
          {canViewCompensation && (
            <section className="mt-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-sm sm:p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]"><Wallet size={16} className="text-[var(--color-accent-dark)]" />Salary history</div>
              {monthSalary ? (
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  <p className="text-[var(--color-text-muted)]">Basic <strong className="block text-[var(--color-text-primary)]">{formatCurrency(monthSalary.basicSalary)}</strong></p>
                  <p className="text-[var(--color-text-muted)]">Allowances <strong className="block text-[var(--color-text-primary)]">{formatCurrency(monthSalary.allowances)}</strong></p>
                  <p className="text-[var(--color-text-muted)]">Deductions <strong className="block text-[var(--color-text-primary)]">{formatCurrency(monthSalary.deductions)}</strong></p>
                  <p className="text-[var(--color-text-muted)]">Payment status <strong className="block text-[var(--color-text-primary)]">{monthSalary.status}</strong></p>
                </div>
              ) : <p className="text-sm text-[var(--color-text-muted)]">No salary record is available for {monthLabel}.</p>}
            </section>
          )}
          </div>
          <div className="space-y-3 lg:col-span-2 lg:col-start-4">
            <section className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]"><Clock3 size={16} className="text-[var(--color-accent-dark)]" />Attendance history</div>
              {monthAttendance.length ? <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {monthAttendance.map((record) => <div key={record.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs transition hover:bg-[var(--color-surface-hover)]">
                  <span className="font-semibold text-[var(--color-text-secondary)]">{new Date(`${record.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  <span className="text-[var(--color-text-muted)]">{record.checkIn || "—"}</span>
                  <span className={`font-bold ${record.status === "Present" ? "text-[var(--color-success)]" : record.status === "Late" ? "text-[var(--color-warning)]" : "text-[var(--color-danger)]"}`}>{record.status}</span>
                </div>)}
              </div> : <p className="text-sm text-[var(--color-text-muted)]">No attendance records for {monthLabel}.</p>}
            </section>

            <section className="max-h-[280px] min-w-0 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--color-text-primary)]"><CalendarDays size={16} className="text-[var(--color-accent-dark)]" />Leave history</div>
              {monthLeaves.length ? <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {monthLeaves.map((leave) => <div key={leave.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-3 py-2.5 text-xs transition hover:bg-[var(--color-surface-hover)]">
                  <div><p className="font-semibold text-[var(--color-text-secondary)]">{leave.leaveType}</p><p className="mt-1 text-[var(--color-text-muted)]">{leave.fromDate} – {leave.toDate}</p></div>
                  <span className="shrink-0 rounded-full bg-[var(--color-surface)] px-2.5 py-1 font-bold text-[var(--color-text-secondary)]">{leave.status}</span>
                </div>)}
              </div> : <p className="text-sm text-[var(--color-text-muted)]">No leave records for {monthLabel}.</p>}
            </section>
          </div>
          </div>
        </div>}
      </section>
    </div>
  );
}

export default EmployeeHistoryModal;
