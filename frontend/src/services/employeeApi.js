import { api } from "./api";

// Only the legacy self-service profile uses the payroll backend.
const employeeListTag = { type: "Employee", id: "LIST" };

export const employeeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getEmployeeByCode: builder.query({
      query: (employeeCode) =>
        `employees/code/${encodeURIComponent(employeeCode)}`,
      providesTags: (result) => [
        employeeListTag,
        ...(result?.data?.id
          ? [{ type: "Employee", id: result.data.id }]
          : []),
      ],
    }),
    getEmployeeProfile: builder.query({
      query: (id) => `employees/${encodeURIComponent(id)}/profile`,
      providesTags: (_result, _error, id) => [
        { type: "Employee", id },
        { type: "EmployeeProfile", id },
      ],
    }),
    updateEmployeeProfile: builder.mutation({
      query: ({ id, body }) => ({
        url: `employees/${encodeURIComponent(id)}/profile`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, error, { id }) =>
        error
          ? []
          : [
              employeeListTag,
              { type: "Employee", id },
              { type: "EmployeeProfile", id },
            ],
    }),
  }),
});

export const {
  useGetEmployeeByCodeQuery,
  useGetEmployeeProfileQuery,
  useUpdateEmployeeProfileMutation,
} = employeeApi;
