export function MonthNotice({ guard }) {
  if (!guard.message) return null;
  return <p className="col-span-full text-sm font-medium" role={guard.loading ? "status" : "alert"}>
    {guard.message} {!guard.loading && guard.retry &&
      <button type="button" className="underline" onClick={guard.retry}>Refresh status</button>}
  </p>;
}
