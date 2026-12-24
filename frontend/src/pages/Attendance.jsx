import { useMemo, useState } from "react";
import { createPortal } from "react-dom";

import {
  CalendarDays,
  Download,
  RefreshCw,
  Clock3,
  ShieldCheck,
  Users,
  ArrowUpRight,
  Plus,
} from "lucide-react";

import { attendanceData } from "../data/attendanceData";
import { useWorkspace } from "../context/WorkspaceContext";
import { PERMISSIONS, ROLES, hasPermission } from "../auth/permissions";

import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceTable from "../components/attendance/AttendanceTable";
import ManualAttendanceModal from "../components/attendance/ManualAttendanceModal";
import CreateAttendanceModal from "../components/attendance/CreateAttendanceModal";
import CorrectionRequestsPanel from "../components/attendance/CorrectionRequestsPanel";

function Attendance() {
  const { attendance: records, setAttendance: setRecords, employees, addNotification, role } = useWorkspace();
  const canCreate = hasPermission(role, PERMISSIONS.ATTENDANCE_CREATE);
  const canCorrect = hasPermission(role, PERMISSIONS.ATTENDANCE_CORRECT);
  const canExport = hasPermission(role, PERMISSIONS.ATTENDANCE_EXPORT);
  const canReset = role === ROLES.SUPER_ADMIN;
  const [selectedDate, setSelectedDate] = useState("2026-12-21");
  const [editingRecord, setEditingRecord] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => record.date === selectedDate);
  }, [records, selectedDate]);

  const handleSaveCorrection = (updatedRecord) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === updatedRecord.id ? updatedRecord : record,
      ),
    );

    setEditingRecord(null);
  };

  const handleCreateAttendance = (record) => {
    setRecords((previous) => [record, ...previous]);
    setSelectedDate(record.date);
    setShowCreateModal(false);
    addNotification(record.employeeId, "Attendance added", `A manual attendance record was added for ${record.date}.`, "info");
  };

  const handleExport = () => {
    if (!filteredRecords.length) return;
    const headers = Object.keys(filteredRecords[0]);
    const rows = [
      headers.join(","),
      ...filteredRecords.map((record) =>
        headers
          .map((header) => `"${String(record[header] ?? "").replace(/"/g, '""')}"`)
          .join(","),
      ),
    ];
    const blob = new Blob(["\uFEFF", rows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetAttendance = () => {
    setRecords(attendanceData);
    setSelectedDate("2026-12-21");
  };

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  );

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-6 shadow-sm sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent-light)]/70 blur-3xl" />
        <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-[var(--color-surface-hover)] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-light)] px-3 py-1.5">
              <CalendarDays
                size={15}
                className="text-[var(--color-accent-dark)]"
              />
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent-dark)]">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
              Attendance Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-secondary)]">
              Monitor employee attendance, track daily presence, and manage
              attendance records from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canCreate && <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <Plus size={16} />
              Manual Entry
            </button>}
            {canReset && <button
              onClick={resetAttendance}
              className="flex items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-text-secondary)] transition hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-hover)]"
            >
              <RefreshCw size={16} />
              Reset Demo
            </button>}

            {canExport && <button
              onClick={handleExport}
              className="flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-accent)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] hover:shadow-md"
            >
              <Download size={17} />
              Export Report
            </button>}
          </div>
        </div>
      </section>

      {/* Daily Overview Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            Daily Attendance Overview
          </h2>

          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Attendance summary and employee records for the selected date.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 shadow-sm">
          <div className="rounded-lg bg-[var(--color-accent-light)] p-2 text-[var(--color-accent-dark)]">
            <CalendarDays size={18} />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="attendance-date"
              className="block text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-light)]"
            >
              Select Date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mt-0.5 w-full border-none bg-transparent text-sm font-semibold text-[var(--color-text-secondary)] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Selected Date Information */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[var(--color-surface)] p-2.5 text-[var(--color-accent-dark)] shadow-sm">
            <Clock3 size={20} />
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              Attendance Date
            </p>

            <p className="mt-0.5 text-sm font-bold text-[var(--color-text-primary)]">
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] shadow-sm">
          <ShieldCheck
            size={15}
            className="text-[var(--color-success)]"
          />
          Daily Records
          <span className="ml-1 rounded-md bg-[var(--color-accent-soft)] px-2 py-1 font-bold text-[var(--color-accent-dark)]">
            {filteredRecords.length}
          </span>
        </div>
      </div>

      {canCorrect && <CorrectionRequestsPanel />}

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-[var(--color-accent-light)] p-2 text-[var(--color-accent-dark)]">
            <Users size={17} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)]">
              Attendance Summary
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Workforce attendance breakdown for the selected day
            </p>
          </div>
        </div>

        <AttendanceStats records={filteredRecords} />
      </section>

      {/* Attendance Records */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text-primary)]">
              Employee Attendance Records
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              View attendance details and make manual corrections.
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-[var(--color-text-muted)]">
            <ArrowUpRight size={15} />
            Attendance Details
          </div>
        </div>

        <AttendanceTable
          records={filteredRecords}
          onEdit={setEditingRecord}
          canEdit={canCorrect}
        />
      </section>

      {/* Correction Modal */}
      {canCorrect && editingRecord && (
        createPortal(<ManualAttendanceModal
          employee={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={handleSaveCorrection}
        />, document.body)
      )}
      {canCreate && showCreateModal && createPortal(
        <CreateAttendanceModal
          employees={employees}
          attendanceRecords={records}
          selectedDate={selectedDate}
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateAttendance}
        />,
        document.body,
      )}
    </div>
  );
}

export default Attendance;
