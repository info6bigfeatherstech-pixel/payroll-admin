import { matchesPunchShift } from "./attendanceRecords.js";
import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { listAll, teamRequest } from "./team.js";
import { formatDay, weekDates, weeklyCounts } from "./attendanceData.js";

function dailyRows(collection, date) {
  return listAll(collection, (path, page) =>
    teamRequest(`/${path}?from=${date}&to=${date}&pageSize=100&page=${page}`));
}

function monthRequest(month, operation, body) {
  return queryTeam(async () => {
    const { data } = await teamRequest("/months/" + month + (operation ? "/" + operation : ""), operation ? "POST" : "GET", body);
    if (data?.month !== month || !["OPEN", "READY", "CLOSED"].includes(data.status) ||
        (operation === "close" && data.status !== "CLOSED") ||
        (operation === "reopen" && data.status === "CLOSED")) {
      throw new Error("Unexpected month response. Refresh to verify the status.");
    }
    return data;
  });
}

function monthTags(result, error, { month }) {
  // Closing may recalculate attendance even when the final blocker check fails.
  if (!result && error?.status >= 400 && error.status < 500 && error.status !== 409) return [];
  return [{ type: "AttendanceMonth", id: month.slice(0, 4) }, { type: "AttendanceMonth", id: month }, "AttendanceDay"];
}

const attendanceApi = api.enhanceEndpoints({ addTagTypes: ["AttendanceDay", "AttendanceMonth"] }).injectEndpoints({
  endpoints: builder => ({
    attendanceMonths: builder.query({
      queryFn: year => queryTeam(async () => {
        const { data } = await teamRequest("/months?year=" + year);
        if (!Array.isArray(data)) throw new Error("Attendance month status unavailable.");
        return data;
      }),
      providesTags: (_, __, year) => [{ type: "AttendanceMonth", id: String(year) }],
      keepUnusedDataFor: 0,
    }),
    attendanceMonthDetail: builder.query({
      queryFn: month => monthRequest(month),
      providesTags: (_, __, month) => [{ type: "AttendanceMonth", id: month }],
      keepUnusedDataFor: 0,
    }),
    closeMonth: builder.mutation({
      queryFn: ({ month, note }) => monthRequest(month, "close", note?.trim() ? { note: note.trim() } : {}),
      invalidatesTags: monthTags,
    }),
    reopenMonth: builder.mutation({
      queryFn: ({ month, reason }) => monthRequest(month, "reopen", { reason: reason.trim() }),
      invalidatesTags: monthTags,
    }),
    linkedEmployee: builder.query({
      // The self-summary includes the authenticated employee even on days without punches.
      queryFn: () => queryTeam(async () => {
        const { data } = await teamRequest("/attendance/me/summary");
        const employee = data?.employee;
        if (!employee?.id || !employee.employeeCode) throw new Error("Incomplete employee details.");
        return employee;
      }),
      keepUnusedDataFor: 0,
    }),
    monthlySummary: builder.query({
      queryFn: month => queryTeam(() => listAll("attendance/summary", (path, page) =>
        teamRequest(`/${path}?month=${month}&pageSize=100&page=${page}`))),
      providesTags: ["AttendanceDay"],
    }),
    dailyRecords: builder.query({
      queryFn: ({ collection, date }) => queryTeam(() => dailyRows(collection, date)),
      providesTags: ["AttendanceDay"],
    }),
    shiftPunches: builder.query({
      queryFn: scope => queryTeam(async () => {
        const { employeeId, date, to } = scope;
        const params = new URLSearchParams({ employeeId, from: date, to, pageSize: 100 });
        const rows = await listAll("punches", (path, page) =>
          teamRequest("/" + path + "?" + params + "&page=" + page));
        return rows.filter(item => matchesPunchShift(item, scope));
      }),
      keepUnusedDataFor: 0,
      providesTags: ["AttendanceDay"],
    }),
    attendanceDetail: builder.query({
      queryFn: ({ collection, id, employeeId, date }) => queryTeam(async () => {
        if (collection === "attendance" && date) {
          if (!employeeId) throw new Error("Select an employee.");
          // List rows identify the day. Only the detail response includes its punch timeline.
          const params = new URLSearchParams({ employeeId, from: date, to: date, pageSize: 1 });
          const { data } = await teamRequest("/attendance?" + params);
          if (!data.length) return null;
          const match = data[0];
          if (!match.id || match.date !== date || match.employee?.id !== employeeId) {
            throw new Error("Attendance record does not match the selected day.");
          }
          id = match.id;
        }
        return (await teamRequest("/" + collection + "/" + encodeURIComponent(id))).data;
      }),
      keepUnusedDataFor: 0,
      providesTags: ["AttendanceDay"],
    }),
    manualPunch: builder.mutation({
      queryFn: body => queryTeam(async () => (await teamRequest("/punches", "POST", body)).data),
      invalidatesTags: (_, error) => error ? [] : ["AttendanceDay"],
    }),
    calculateAttendance: builder.mutation({
      queryFn: body => queryTeam(async () => (await teamRequest("/attendance/calculate", "POST", body)).data),
      invalidatesTags: (_, error) => error ? [] : ["AttendanceDay"],
    }),
    weeklyAttendance: builder.query({
      providesTags: ["AttendanceDay"],
      queryFn: ({ monday }) => queryTeam(async () => {
        const dates = weekDates(monday);
        // Only summaries include the company's configured short-day credit.
        const summaries = await Promise.all(dates.map(date => dailyRows("attendance/summary", date)));
        return weeklyCounts(summaries);
      }),
    }),
    employeeHistory: builder.query({
      providesTags: ["AttendanceDay"],
      queryFn: ({ employeeId, month }) => queryTeam(async () => {
        if (!employeeId) throw new Error("Select an employee.");
        const [year, number] = month.split("-").map(Number);
        const last = new Date(year, number, 0).getDate();
        const filter = "employeeId=" + encodeURIComponent(employeeId);
        const [days, summaries] = await Promise.all([
          teamRequest(`/attendance?${filter}&from=${month}-01&to=${month}-${last}&pageSize=31&sortOrder=asc`),
          teamRequest(`/attendance/summary?${filter}&month=${month}`),
        ]);
        const summary = summaries.data.find(row => row.employee?.id === employeeId);
        const records = days.data.filter(row => row.employee?.id === employeeId).map(formatDay);
        if (!summary && records.length) throw new Error("Attendance summary unavailable.");
        return { records, summary };
      }),
    }),
    selfHistory: builder.query({
      providesTags: ["AttendanceDay"],
      queryFn: ({ month }) => queryTeam(async () => {
        const [year, number] = month.split("-").map(Number);
        const last = new Date(year, number, 0).getDate();
        const [days, summary] = await Promise.all([
          teamRequest(`/attendance/me?from=${month}-01&to=${month}-${last}&pageSize=31&sortOrder=asc`),
          teamRequest(`/attendance/me/summary?month=${month}`),
        ]);
        return { records: days.data.map(formatDay), summary: summary.data };
      }),
    }),
    recentAttendance: builder.query({
      providesTags: ["AttendanceDay"],
      queryFn: ({ today }) => queryTeam(async () => {
        const result = await teamRequest(`/attendance/me?to=${today}&pageSize=5&sortOrder=desc`);
        return result.data.map(record => ({ ...formatDay(record), shift: record.shift }));
      }),
    }),
  }),
});

export const {
  useAttendanceMonthDetailQuery, useCloseMonthMutation, useReopenMonthMutation,
  useAttendanceMonthsQuery, useLinkedEmployeeQuery, useWeeklyAttendanceQuery, useEmployeeHistoryQuery, useSelfHistoryQuery, useRecentAttendanceQuery,
  useMonthlySummaryQuery, useDailyRecordsQuery, useShiftPunchesQuery, useAttendanceDetailQuery, useManualPunchMutation, useCalculateAttendanceMutation,
} = attendanceApi;
