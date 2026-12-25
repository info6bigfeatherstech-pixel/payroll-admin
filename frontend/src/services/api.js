import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

export const api = createApi({
  reducerPath: "payrollApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${apiBaseUrl.replace(/\/+$/, "")}/`,
  }),
  tagTypes: ["Employee", "EmployeeProfile", "Department"],
  endpoints: () => ({}),
});
