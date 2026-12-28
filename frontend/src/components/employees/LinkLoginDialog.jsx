import { useState } from "react";
import { Link2 } from "lucide-react";
import { api } from "../../services/api";
import { queryTeam } from "../../services/directoryApi";
import { linkEmployeeLogin, matchingLogins } from "../../services/employeeLogin";
import DirectoryDialog, { field, FormActions } from "../DirectoryDialog";

const loginApi = api.injectEndpoints({
  endpoints: builder => ({
    matchingLogins: builder.query({
      queryFn: email => queryTeam(() => matchingLogins(email)),
      keepUnusedDataFor: 0,
    }),
    linkEmployeeLogin: builder.mutation({
      queryFn: ({ employeeId, userId }) => queryTeam(() => linkEmployeeLogin(employeeId, userId)),
      invalidatesTags: (_, error) => error ? [] : ["TeamEmployee", "DirectoryUsers"],
    }),
  }),
});

export default function LinkLoginDialog({ employee, onClose, onLinked }) {
  const [userId, setUserId] = useState("");
  const matches = loginApi.useMatchingLoginsQuery(employee.email, { refetchOnMountOrArgChange: true });
  const [link, { isLoading, error, reset }] = loginApi.useLinkEmployeeLoginMutation();
  const selected = matches.currentData?.find(user => user.id === userId);
  const ready = selected && !matches.error && !matches.isFetching;

  async function submit(event) {
    event.preventDefault();
    if (!ready || isLoading) return;
    const result = await link({ employeeId: employee.id, userId });
    if (!result.error) onLinked();
  }

  return <DirectoryDialog title="Link Existing User" section="Employees" icon={Link2} onClose={onClose} busy={isLoading}>
    <form onSubmit={submit}>
      <fieldset disabled={isLoading} className="space-y-4">
        <div className="rounded-xl bg-[var(--color-surface-secondary)] p-4">
          <p className="font-semibold">{employee.fullName} ({employee.employeeCode})</p>
          <p className="mt-1 break-all text-xs text-[var(--color-text-secondary)]">{employee.email}</p>
        </div>
        {matches.isFetching ? <p role="status">Checking available logins...</p> :
          matches.error ? <p role="alert">{matches.error.message}</p> :
          !matches.currentData?.length ? <p role="status">No active, unlinked user has this email. Check the email or use Create login if the employee needs a new account.</p> :
          <label className="block">Existing user
            <select className={field} value={userId} required onChange={event => { reset(); setUserId(event.target.value); }}>
              <option value="">Select a matching user</option>
              {matches.currentData.map(user => <option key={user.id} value={user.id}>{user.fullName} ({user.role?.name})</option>)}
            </select>
          </label>}
        {ready && <p className="text-sm text-[var(--color-text-secondary)]">
          Linking will change the account name from <strong>{selected.fullName}</strong> to <strong>{employee.fullName}</strong>.
          The password and role ({selected.role?.name}) will stay the same.
        </p>}
        {error && <p role="alert">{error.message}</p>}
        {!matches.isFetching && (matches.error || error || !matches.currentData?.length) &&
          <button type="button" className="text-xs font-semibold underline" onClick={() => {
            reset();
            setUserId("");
            matches.refetch();
          }}>Check again</button>}
      </fieldset>
      <FormActions busy={isLoading} disabled={!ready} onClose={onClose}>{isLoading ? "Linking..." : "Link User"}</FormActions>
    </form>
  </DirectoryDialog>;
}
