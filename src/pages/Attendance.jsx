import { useMemo, useState } from "react";

import {
  CalendarDays,
  Download,
  RefreshCw,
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
    return records.filter(
      (record) => record.date === selectedDate
    );
  }, [records, selectedDate]);

  const handleSaveCorrection = (updatedRecord) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === updatedRecord.id
          ? updatedRecord
          : record
      )
    );

    setEditingRecord(null);
  };

  const resetAttendance = () => {
    setRecords(attendanceData);
    setSelectedDate("2026-12-21");
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Attendance Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage daily employee attendance.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={resetAttendance}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Reset Demo
          </button>

          <button
            onClick={() => alert("Attendance export will be implemented later.")}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Download size={17} />
            Export Report
          </button>

        </div>

      </div>

      {/* Date Selector */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-card sm:flex-row sm:items-center">

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Daily Attendance Overview
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Select a date to view attendance records.
          </p>
        </div>

        <div className="flex items-center gap-3">

          <CalendarDays size={18} className="text-primary" />

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-primary"
          />

        </div>

      </div>

      {/* Statistics */}
      <AttendanceStats records={filteredRecords} />

      {/* Attendance Table */}
      <AttendanceTable
        records={filteredRecords}
        onEdit={setEditingRecord}
      />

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