import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, teamRequest } from "./team.js";
import { hasPermission, PLATFORM_PERMISSIONS } from "../auth/permissions.js";
import { workspaceIdentity } from "../context/workspaceIdentity.js";

export function validCompanyId(id) {
  return typeof id === "string" && /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id);
}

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
    platformCompany: builder.query({
      queryFn: id => queryTeam(async () => {
        const user = getUser();
        if (!user || user.company !== null || user.mustChangePassword ||
            !hasPermission(workspaceIdentity(user).role, PLATFORM_PERMISSIONS.COMPANIES_VIEW)) {
          throw new Error("Company details access denied.");
        }
        if (!validCompanyId(id)) throw new Error("Invalid company ID.");
        const { data } = await teamRequest("/companies/" + encodeURIComponent(id));
        if (data?.id !== id || typeof data.isActive !== "boolean") {
          throw new Error("Could not verify company details.");
        }
        return data;
      }),
    }),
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

export const { usePlatformCompaniesQuery, usePlatformCompanyQuery } = platformApi;
