import { useEffect, useState } from "react";
import { api } from "./api";
import { queryTeam } from "./directoryApi";
import { listAll, teamRequest } from "./team";

const paths = { TeamEmployee: "/employees", Designation: "/organization/designations" };

const workforce = api.injectEndpoints({
  endpoints: builder => ({
    records: builder.query({
      queryFn: ({ type, ...params }) => queryTeam(() =>
        teamRequest(paths[type] + "?" + new URLSearchParams(params))),
      providesTags: (_, __, { type }) => [type],
    }),
    record: builder.query({
      queryFn: ({ type, id }) => queryTeam(async () =>
        (await teamRequest(paths[type] + "/" + encodeURIComponent(id))).data),
      providesTags: (_, __, { type }) => [type],
      keepUnusedDataFor: 0,
    }),
    reportingManagers: builder.query({
      queryFn: () => queryTeam(() => listAll("employees", (collection, page) =>
        teamRequest("/" + collection + "?isActive=true&pageSize=100&page=" + page))),
      providesTags: ["TeamEmployee"],
    }),
    activeRoles: builder.query({
      queryFn: () => queryTeam(async () => (await listAll("roles")).filter(role => role.isActive)),
      providesTags: ["DirectoryRoles"],
    }),
  }),
});

export const { useRecordsQuery, useRecordQuery, useReportingManagersQuery, useActiveRolesQuery } = workforce;

// Send credentials directly so mutation arguments never store passwords in Redux.
export async function saveRecord(dispatch, type, id, body, action = "save") {
  const path = paths[type] + (id ? "/" + encodeURIComponent(id) : "");
  const method = action === "deactivate" ? "DELETE" : id && action !== "login" ? "PATCH" : "POST";
  await teamRequest(path + (action === "login" ? "/login" : ""), method, body);
  dispatch(api.util.invalidateTags(["TeamEmployee", type === "Designation" ? "Designation" : "DirectoryUsers"]));
}

export function useSearch(value) {
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setTerm(value.trim()), 350);
    return () => clearTimeout(timer);
  }, [value]);
  return term;
}
