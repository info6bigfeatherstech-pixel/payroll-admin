import { matchesPunchShift } from "./attendanceRecords.js";
import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { listAll, teamRequest } from "./team.js";
import { formatDay, weekDates, weeklyCounts } from "./attendanceData.js";

function dailyRows(collection, date) {
  return listAll(collection, (path, page) =>
    teamRequest(`/${path}?from=${date}&to=${date}&pageSize=100&page=${page}`));
}

const attendanceApi = api.enhanceEndpoints({ addTagTypes: ["AttendanceDay"] }).injectEndpoints({
  endpoints: builder => ({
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
      queryFn: ({ collection, id }) => queryTeam(async () =>
        (await teamRequest("/" + collection + "/" + encodeURIComponent(id))).data),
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
        const records = await listAll("attendance", (path, page) =>
          teamRequest(`/${path}?from=${monday}&to=${dates[6]}&pageSize=100&page=${page}`));
        return weeklyCounts(dates, records);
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
        return result.data.map(formatDay);
      }),
    }),
  }),
});

export const {
  useLinkedEmployeeQuery, useWeeklyAttendanceQuery, useSelfHistoryQuery, useRecentAttendanceQuery,
  useMonthlySummaryQuery, useDailyRecordsQuery, useShiftPunchesQuery, useAttendanceDetailQuery, useManualPunchMutation, useCalculateAttendanceMutation,
} = attendanceApi;
