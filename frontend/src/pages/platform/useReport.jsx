import { useState } from "react";
import { Choice, Dates } from "../../components/platformAdmin/ui";
import { distribute, sum, snapshots } from "../../services/platformMetrics";
const groups = (rows) =>
  [...new Set(rows.map((r) => r.plan))].map((label) => ({
    label,
    value: rows.filter((r) => r.plan === label).length,
  }));
const services = (data, rows) =>
  distribute(data.modules, sum(rows, "requests"), data.moduleWeights);
function useReport(data, rows) {
  const [range, set] = useState(data.period),
    [company, C] = useState("");
  const selected = rows.filter((r) => !company || r.company === company);
  const filtered = selected.flatMap((c) => {
    const period = snapshots(data.history, [c], range, "Daily");
    if (!period.length) return [];
    return [
      {
        ...c,
        ...period.at(-1),
        requests: sum(period, "requests"),
        failed: sum(period, "failed"),
      },
    ];
  });
  return {
    range,
    selected,
    filtered,
    controls: (
      <div className="pf-row">
        {rows.length > 1 && (
          <Choice
            label="companies"
            all
            options={rows.map((r) => r.company)}
            value={company}
            onChange={C}
          />
        )}
        <Dates range={range} set={set} min={data.start} max={data.period.to} />
      </div>
    ),
  };
}
export { groups, services, useReport };
