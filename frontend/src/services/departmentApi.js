import { api } from "./api";
import { teamRequest } from "./team";

const path = "/organization/departments";
const byId = (id) => path + "/" + encodeURIComponent(id);

async function departmentRequest(url, method, body) {
  try {
    return { data: await teamRequest(url, method, body) };
  } catch (error) {
    return {
      error: {
        status: error.status ?? "FETCH_ERROR",
        data: { error: { message: error.message } },
      },
    };
  }
}

const departmentListTag = { type: "Department", id: "LIST" };

export const departmentApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDepartmentOptions: builder.query({
      async queryFn() {
        const data = [];
        for (let page = 1; ; page++) {
          const result = await departmentRequest(path + "?isActive=true&pageSize=100&page=" + page);
          if (result.error) return { error: result.error };
          data.push(...result.data.data);
          if (page >= (result.data.meta?.totalPages ?? 1)) return { data: { data } };
        }
      },
      providesTags: [departmentListTag],
    }),
    getDepartments: builder.query({
      queryFn: ({ page = 1, pageSize = 20 } = {}) =>
        departmentRequest(path + "?" + new URLSearchParams({ page, pageSize })),
      providesTags: (result) => [
        departmentListTag,
        ...(result?.data ?? []).map(({ id }) => ({ type: "Department", id })),
      ],
    }),
    getDepartmentById: builder.query({
      queryFn: (id) => departmentRequest(byId(id)),
      providesTags: (_result, _error, id) => [{ type: "Department", id }],
    }),
    createDepartment: builder.mutation({
      queryFn: (body) => departmentRequest(path, "POST", body),
      invalidatesTags: (_result, error) =>
        error ? [] : [departmentListTag],
    }),
    updateDepartment: builder.mutation({
      queryFn: ({ id, body }) => departmentRequest(byId(id), "PATCH", body),
      invalidatesTags: (_result, error, { id }) =>
        error
          ? []
          : [departmentListTag, { type: "Department", id }, "TeamEmployee"],
    }),
    deleteDepartment: builder.mutation({
      queryFn: (id) => departmentRequest(byId(id), "DELETE"),
      invalidatesTags: (_result, error, id) =>
        error
          ? []
          : [departmentListTag, { type: "Department", id }, "TeamEmployee"],
    }),
  }),
});

export const {
  useGetDepartmentOptionsQuery,
  useGetDepartmentsQuery,
  useGetDepartmentByIdQuery,
  useCreateDepartmentMutation,
  useUpdateDepartmentMutation,
  useDeleteDepartmentMutation,
} = departmentApi;
