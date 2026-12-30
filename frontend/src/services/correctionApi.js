import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { teamRequest } from "./team.js";
import { manualBody } from "./attendanceRecords.js";

const path = own => own ? "/corrections/me" : "/corrections";

export function correctionBody(action, { employeeId, date, time, punchId, reason, timezone }) {
  reason = reason.trim();
  if (reason.length < 5 || reason.length > 500) throw new Error("Enter a reason between 5 and 500 characters.");
  if (action === "add") {
    const { punchedAt } = manualBody(employeeId, date, time, timezone);
    return { employeeId, punchedAt, reason };
  }
  if (!["ignore", "restore"].includes(action) || !punchId) throw new Error("Select a valid punch.");
  return { punchId, reason };
}

const corrections = api.enhanceEndpoints({ addTagTypes: ["Correction", "AttendanceDay"] }).injectEndpoints({
  endpoints: builder => ({
    corrections: builder.query({
      queryFn: ({ own, filters, page }) => queryTeam(() => {
        const params = new URLSearchParams({ page, pageSize: 10 });
        for (const [key, value] of Object.entries(filters)) {
          if (value && !(own && key === "employeeId")) params.set(key, value);
        }
        return teamRequest(path(own) + "?" + params);
      }),
      providesTags: ["Correction"],
      keepUnusedDataFor: 0,
    }),
    correctionDetail: builder.query({
      queryFn: ({ own, id }) => queryTeam(async () =>
        (await teamRequest(path(own) + "/" + encodeURIComponent(id))).data),
      providesTags: ["Correction"],
      keepUnusedDataFor: 0,
    }),
    saveCorrection: builder.mutation({
      queryFn: ({ action, values }) => queryTeam(async () =>
        (await teamRequest("/corrections/" + action, "POST", correctionBody(action, values))).data),
      invalidatesTags: (_, error) => error ? [] : ["Correction", "AttendanceDay"],
    }),
  }),
});

export const { useCorrectionsQuery, useCorrectionDetailQuery, useSaveCorrectionMutation } = corrections;
