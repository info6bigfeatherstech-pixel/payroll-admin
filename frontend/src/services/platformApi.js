import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { teamRequest } from "./team.js";

export const platformApi = api.injectEndpoints({
  endpoints: builder => ({
    platformCompanies: builder.query({
      queryFn: ({ page = 1, pageSize = 5, isActive }) => queryTeam(async () => {
        const params = new URLSearchParams({ page, pageSize, sortBy: "createdAt", sortOrder: "desc" });
        if (typeof isActive === "boolean") params.set("isActive", String(isActive));
        const { data, meta } = await teamRequest("/companies?" + params);
        if (!Array.isArray(data) || !Number.isInteger(meta?.total) || !Number.isInteger(meta.totalPages)) {
          throw new Error("Company data is unavailable.");
        }
        return { companies: data, total: meta.total, totalPages: meta.totalPages };
      }),
    }),
  }),
});

export const { usePlatformCompaniesQuery } = platformApi;
