import { createApi, defaultSerializeQueryArgs, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import { getUser } from "./team.js";

export const api = createApi({
  reducerPath: "payrollApi",
  baseQuery: fakeBaseQuery(),
  serializeQueryArgs(options) {
    // Scope the cache only. Endpoint arguments also build URLs and must stay unchanged.
    const user = getUser();
    const scope = JSON.stringify([user?.company?.id ?? null, user?.id ?? null]);
    return scope + ":" + defaultSerializeQueryArgs(options);
  },
  tagTypes: ["Employee", "EmployeeProfile", "Department", "DirectoryUsers", "DirectoryRoles", "TeamEmployee", "Designation"],
  endpoints: () => ({}),
});
