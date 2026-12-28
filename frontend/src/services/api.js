import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  reducerPath: "payrollApi",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Employee", "EmployeeProfile", "Department", "DirectoryUsers", "DirectoryRoles", "TeamEmployee", "Designation"],
  endpoints: () => ({}),
});
