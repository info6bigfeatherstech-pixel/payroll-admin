import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { teamRequest } from "./team.js";

export const companySortFields = Object.freeze({
  name: "Company Name",
  code: "Company Code",
  createdAt: "Registration Date",
  updatedAt: "Last Updated",
});

export const platformApi = api.injectEndpoints({
  // Vite can reload this module while the shared API still holds the old list query.
  overrideExisting: true,
  endpoints: builder => ({
    platformCompanies: builder.query({
      queryFn: ({ page = 1, pageSize = 5, search, isActive, sortBy, sortOrder } = {}) => queryTeam(async () => {
        const params = new URLSearchParams({
          page, pageSize,
          sortBy: Object.hasOwn(companySortFields, sortBy) ? sortBy : "createdAt",
          sortOrder: sortOrder === "asc" ? "asc" : "desc",
        });
        if (search?.trim()) params.set("search", search.trim());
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
