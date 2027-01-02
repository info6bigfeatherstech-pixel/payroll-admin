import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { teamRequest } from "./team.js";

const tags = ["Holiday", "AttendanceDay", "AttendanceMonth", "LeaveRequest", "LeaveBalance"];
const path = id => "/holidays/" + encodeURIComponent(id);
const fields = ({ date, name, description }) => ({ date, name, description });

export function validDate(value) {
  return /^(20\d\d|2100)-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().slice(0, 10) === value;
}

export function filterError({ year, from, to }) {
  if (from || to) {
    if (year) return "Choose either a year or a date range.";
    if (!validDate(from) || !validDate(to)) return "Choose both dates between 2000 and 2100.";
    if (from > to) return "To Date must be on or after From Date.";
    if (Date.parse(to) - Date.parse(from) >= 366 * 86400000) return "Choose at most 366 days.";
  } else if (!/^(20\d\d|2100)$/.test(year)) return "Enter a year between 2000 and 2100.";
}

export function holidayError({ name, date, description }) {
  if ([name, description].some(text => Array.from(text || "").some(c => {
    const n = c.charCodeAt(0);
    return n === 127 || (n < 32 && ![9, 10, 13].includes(n));
  }))) return "Remove invalid control characters.";
  const length = name.trim().replace(/\s+/g, " ").length;
  if (length < 2 || length > 120) return "Enter a holiday name of 2–120 characters.";
  if (!validDate(date)) return "Choose a valid date between 2000 and 2100.";
  if (description?.trim().length > 500) return "Description cannot exceed 500 characters.";
}

async function request(url, method, body) {
  return (await teamRequest(url, method, body)).data;
}

export const holidayApi = api.enhanceEndpoints({ addTagTypes: tags }).injectEndpoints({
  endpoints: builder => {
    const write = save => builder.mutation({
      queryFn: args => queryTeam(() => save(args)),
      invalidatesTags: (_, error) => error ? [] : tags,
    });
    return {
      getHolidays: builder.query({
        queryFn: ({ year, from, to } = {}) => queryTeam(async () => {
          if (!year && !from && !to) return request("/holidays");
          const error = filterError({ year, from, to });
          if (error) throw new Error(error);
          return request("/holidays?" + new URLSearchParams(year ? { year } : { from, to }));
        }),
        providesTags: ["Holiday"],
        keepUnusedDataFor: 0,
      }),
      getHolidayById: builder.query({
        queryFn: id => queryTeam(() => request(path(id))),
        providesTags: ["Holiday"],
        keepUnusedDataFor: 0,
      }),
      createHoliday: write(body => request("/holidays", "POST", fields(body))),
      updateHoliday: write(({ id, ...body }) => request(path(id), "PATCH", fields(body))),
      deleteHoliday: write(id => request(path(id), "DELETE")),
    };
  },
});

export const { useGetHolidaysQuery, useGetHolidayByIdQuery, useLazyGetHolidayByIdQuery,
  useCreateHolidayMutation, useUpdateHolidayMutation, useDeleteHolidayMutation } = holidayApi;
