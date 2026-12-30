import { api } from "./api.js";
import { queryTeam } from "./directoryApi.js";
import { getUser, teamRequest } from "./team.js";
import { companyQueryId } from "../context/workspaceIdentity.js";

export const companyApi = api.enhanceEndpoints({ addTagTypes: ["CurrentCompany"] }).injectEndpoints({
  endpoints: builder => ({
    currentCompany: builder.query({
      queryFn: companyId => queryTeam(async () => {
        if (!companyId || companyQueryId(getUser()) !== companyId) {
          throw new Error("Company access is unavailable for this session.");
        }
        const { data } = await teamRequest("/companies/me");
        if (!data?.id) throw new Error("Company information is unavailable.");
        if (data.id !== companyId || companyQueryId(getUser()) !== companyId) {
          throw new Error("Company identity could not be verified.");
        }
        return data;
      }),
      providesTags: (_data, _error, id) => [{ type: "CurrentCompany", id }],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useCurrentCompanyQuery } = companyApi;
