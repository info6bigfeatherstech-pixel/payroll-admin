import { api } from "./api";

const departmentListTag = { type: "Department", id: "LIST" };

export const departmentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDepartments: builder.query({
      query: ({ page = 1, pageSize = 20 } = {}) => ({
        url: "departments",
        params: { page, pageSize },
      }),
      providesTags: (result) => [
        departmentListTag,
        ...(result?.data ?? []).map(({ id }) => ({ type: "Department", id })),
      ],
    }),
    getDepartmentById: builder.query({
      query: (id) => `departments/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [{ type: "Department", id }],
    }),
    createDepartment: builder.mutation({
      query: (body) => ({
        url: "departments",
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, error) =>
        error ? [] : [departmentListTag],
    }),
    updateDepartment: builder.mutation({
      query: ({ id, body }) => ({
        url: `departments/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, error, { id }) =>
        error
          ? []
          : [departmentListTag, { type: "Department", id }, "Employee"],
    }),
    deleteDepartment: builder.mutation({
      query: (id) => ({
        url: `departments/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, error, id) =>
        error
          ? []
          : [departmentListTag, { type: "Department", id }, "Employee"],
    }),
  }),
});

export const {
  useGetDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;
