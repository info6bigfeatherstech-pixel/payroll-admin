import { useMemo, useState } from "react";

import {
  CalendarDays,
  Download,
  RefreshCw,
  Clock3,
  ShieldCheck,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { attendanceData } from "../data/attendanceData";

import AttendanceStats from "../components/attendance/AttendanceStats";
import AttendanceTable from "../components/attendance/AttendanceTable";
import ManualAttendanceModal from "../components/attendance/ManualAttendanceModal";

function Attendance() {
  const [records, setRecords] = useState(attendanceData);
  const [selectedDate, setSelectedDate] = useState("2026-12-21");
  const [editingRecord, setEditingRecord] = useState(null);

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
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-50 blur-3xl" />

        <div className="absolute -bottom-20 right-40 h-48 w-48 rounded-full bg-indigo-50/70 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5">
              <CalendarDays size={15} className="text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                Workforce Management
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Attendance Management
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Monitor employee attendance, track daily presence, and manage
              attendance records from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={resetAttendance}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Reset Demo
            </button>

            <button
              onClick={() =>
                alert("Attendance export will be implemented later.")
              }
              className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
            >
              <Download size={17} />
              Export Report
            </button>
          </div>
        </div>
      </section>

      {/* Daily Overview Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Daily Attendance Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Attendance summary and employee records for the selected date.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
          <div className="rounded-lg bg-blue-50 p-2 text-primary">
            <CalendarDays size={18} />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="attendance-date"
              className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
            >
              Select Date
            </label>

            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="mt-0.5 w-full border-none bg-transparent text-sm font-semibold text-slate-700 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Selected Date Information */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white p-2.5 text-primary shadow-sm">
            <Clock3 size={20} />
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              Attendance Date
            </p>

            <p className="mt-0.5 text-sm font-bold text-slate-800">
              {formattedDate}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm">
          <ShieldCheck size={15} className="text-emerald-500" />
          Daily Records
          <span className="ml-1 rounded-md bg-blue-50 px-2 py-1 font-bold text-primary">
            {filteredRecords.length}
          </span>
        </div>
      </div>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Users size={18} className="text-primary" />
          <h2 className="text-base font-bold text-slate-800">
            Attendance Summary
          </h2>
        </div>

        <AttendanceStats records={filteredRecords} />
      </section>

      {/* Attendance Records */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Employee Attendance Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View attendance details and make manual corrections.
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs font-semibold text-slate-400">
            <ArrowUpRight size={15} />
            Attendance Details
          </div>
        </div>

        <AttendanceTable records={filteredRecords} onEdit={setEditingRecord} />
      </section>

      {/* Correction Modal */}
      {editingRecord && (
        <ManualAttendanceModal
          employee={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={handleSaveCorrection}
        />
      )}
    </div>
  );
}

export default Attendance;
