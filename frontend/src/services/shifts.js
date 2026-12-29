import { api } from "./api";
import { queryTeam } from "./directoryApi";
import { listAll, teamRequest } from "./team";

const shifts = api.enhanceEndpoints({ addTagTypes: ["Shift"] }).injectEndpoints({
  endpoints: builder => ({
    shiftPage: builder.query({
      queryFn: ({ assignments, ...params }) => queryTeam(() => {
        const path = assignments ? "/shifts/assignments" : "/shifts";
        return teamRequest(path + "?" + new URLSearchParams(params));
      }),
      providesTags: ["Shift", "TeamEmployee"],
    }),
    shiftOptions: builder.query({
      queryFn: () => queryTeam(() => listAll("shifts")),
      providesTags: ["Shift"],
    }),
    shiftDetail: builder.query({
      queryFn: id => queryTeam(async () => (await teamRequest("/shifts/" + id)).data),
      providesTags: ["Shift"],
      keepUnusedDataFor: 0,
    }),
    currentShift: builder.query({
      queryFn: ({ employeeId, date }) => queryTeam(async () => {
        try {
          return (await teamRequest("/shifts/assignments/current/" + employeeId + (date ? "?date=" + date : ""))).data;
        } catch (error) {
          if (error.status === 404 && error.message.startsWith("No shift")) return null;
          throw error;
        }
      }),
      providesTags: ["Shift", "TeamEmployee"],
      keepUnusedDataFor: 0,
    }),
    saveShift: builder.mutation({
      queryFn: ({ mode, id, body }) => queryTeam(() => {
        if (mode === "assign") return teamRequest("/shifts/assignments", "POST", body);
        if (mode === "create") return teamRequest("/shifts", "POST", body);
        return teamRequest("/shifts/" + id, mode === "deactivate" ? "DELETE" : "PATCH", body);
      }),
      invalidatesTags: (_, error) => error ? [] : ["Shift", "TeamEmployee"],
    }),
  }),
});

export const { useShiftPageQuery, useShiftOptionsQuery, useShiftDetailQuery, useCurrentShiftQuery, useSaveShiftMutation } = shifts;
