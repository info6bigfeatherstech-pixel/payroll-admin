import { api } from "./api";

const employeeListTag = { type: "Employee", id: "LIST" };

export const employeeApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getEmployees: builder.query({
      query: ({ page = 1, pageSize = 20 } = {}) => ({
        url: "employees",
        params: { page, pageSize },
      }),
      providesTags: (result) => [
        employeeListTag,
        ...(result?.data ?? []).map(({ id }) => ({ type: "Employee", id })),
      ],
    }),
    getEmployeeById: builder.query({
      query: (id) => `employees/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Employee", id }],
    }),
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
    createEmployee: builder.mutation({
      query: (body) => ({
        url: "employees",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, error) =>
        error ? [] : [employeeListTag, "Department"],
    }),
    updateEmployee: builder.mutation({
      query: ({ id, body }) => ({
        url: `employees/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, error, { id }) =>
        error
          ? []
          : [employeeListTag, { type: "Employee", id }, "Department"],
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
    deleteEmployee: builder.mutation({
      query: (id) => ({
        url: `employees/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, error, id) =>
        error
          ? []
          : [employeeListTag, { type: "Employee", id }, "Department"],
    }),
  }),
});

export const {
  useGetEmployeesQuery,
  useGetEmployeeByIdQuery,
  useGetEmployeeByCodeQuery,
  useGetEmployeeProfileQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useUpdateEmployeeProfileMutation,
  useDeleteEmployeeMutation,
} = employeeApi;
