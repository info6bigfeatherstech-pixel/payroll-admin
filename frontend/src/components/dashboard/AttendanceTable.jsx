import { filterRecords } from "../../services/attendanceRecords";
import { useState } from "react";
import { useDailyRecordsQuery } from "../../services/attendanceApi";
import { RecordDetails } from "../attendance/AttendanceDialogs";
import AttendanceTable from "../attendance/AttendanceTable";

export default function TodayAttendance({ date }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [detail, setDetail] = useState(null);
  const { currentData, error, refetch } = useDailyRecordsQuery(
    { collection: "attendance", date }, { pollingInterval: 60000, refetchOnMountOrArgChange: true },
  );
  if (error) return <p role="alert">{error.message} <button onClick={refetch} className="underline">Retry</button></p>;
  if (!currentData) return <p role="status">Loading attendance...</p>;
  const records = filterRecords(currentData, query, filter);
  return <>
    <AttendanceTable {...{ records, query, setQuery, filter, setFilter }} onView={setDetail} />
    {detail && <RecordDetails collection="attendance" id={detail} onClose={() => setDetail(null)} />}
  </>;
}
