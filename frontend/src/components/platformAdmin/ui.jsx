import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { ArrowUpDown, X } from "lucide-react";
import "./ui.css";
import { fmt } from "../../services/platformMetrics";
export function Stats({ values }) {
  return (
    <div className="pf-stats">
      {Object.entries(values).map(([key, v]) => (
        <div key={key}>
          <small>{key}</small>
          <strong>{fmt(v)}</strong>
        </div>
      ))}
    </div>
  );
}
export function Choice({ label, options, value, onChange, all = false }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {all && <option value="">All {label}</option>}
      {options.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
export function Tabs({ items, value, set }) {
  return (
    <div className="pf-row">
      {items.map((i) => (
        <button key={i} aria-pressed={value === i} onClick={() => set(i)}>
          {i}
        </button>
      ))}
    </div>
  );
}
export function Dates({ range, set, min, max }) {
  return (
    <>
      {["from", "to"].map((k) => (
        <label key={k}>
          {k}{" "}
          <input
            type="date"
            min={k === "to" ? range.from : min}
            max={k === "from" ? range.to : max}
            value={range[k]}
            onChange={(e) => {
              if (e.target.value && e.target.validity.valid)
                set({ ...range, [k]: e.target.value });
            }}
          />
        </label>
      ))}
    </>
  );
}
export function Chart({ title, data, keys = ["value"], bars = false }) {
  const Frame = bars ? BarChart : AreaChart,
    Series = bars ? Bar : Area;
  return (
    <section>
      <h3>{title}</h3>
      {!data.length ? (
        "No readings in this period"
      ) : (
        <ResponsiveContainer width="100%" height={218}>
          <Frame data={data} margin={{ top: 12, right: 16 }}>
            <CartesianGrid stroke="#edf1f6" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={18}
            />
            <YAxis
              width={48}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) =>
                Intl.NumberFormat("en", { notation: "compact" }).format(v)
              }
              axisLine={false}
              tickLine={false}
            />
            <Tooltip formatter={fmt} />
            {keys.length > 1 && <Legend />}
            {keys.map((key, i) => {
              const color = i ? "#0f998b" : "var(--color-primary)";
              return (
                <Series
                  key={key}
                  dataKey={key}
                  {...(!bars && data.length === 1 ? { dot: { r: 4 } } : {})}
                  stroke={color}
                  fill={color}
                  fillOpacity={bars ? 0.9 : 0.12}
                  strokeWidth={2}
                  type="monotone"
                  radius={bars ? [5, 5, 0, 0] : undefined}
                  maxBarSize={42}
                />
              );
            })}
          </Frame>
        </ResponsiveContainer>
      )}
    </section>
  );
}
export function Meter({ value }) {
  return (
    <div className="pf-meter">
      <span>
        <i
          style={{
            width: Math.min(value, 100) + "%",
            background:
              value >= 100 ? "#dc4556" : value >= 85 ? "#db921b" : "var(--color-primary)",
          }}
        />
      </span>
      {value}%
    </div>
  );
}
export function Table({
  title,
  rows,
  columns,
  filters = [],
  action,
  link = false,
  size = 6,
}) {
  const [search, S] = useState(""),
    [filter, F] = useState({}),
    [page, P] = useState(0),
    [[sort, dir], order] = useState(["", 1]);
  const keys = Object.keys(columns);
  const result = rows
    .filter(
      (r) =>
        keys.some((k) =>
          String(r[k]).toLowerCase().includes(search.toLowerCase()),
        ) && filters.every((k) => !filter[k] || filter[k] === r[k]),
    )
    .sort((a, b) =>
      sort
        ? dir *
          (typeof a[sort] === "number"
            ? a[sort] - b[sort]
            : String(a[sort]).localeCompare(String(b[sort]), "en", {
                numeric: true,
              }))
        : 0,
    );
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(result.length / size) - 1),
  );
  return (
    <section>
      <div className="pf-row">
        <h3>
          {title} <small> · {result.length}</small>
        </h3>
        <input
          type="search"
          aria-label={"Search " + title}
          placeholder="Search…"
          value={search}
          onChange={(e) => {
            S(e.target.value);
            P(0);
          }}
        />
        {filters.map((k) => (
          <Choice
            key={k}
            all
            label={columns[k]}
            value={filter[k] || ""}
            options={[...new Set(rows.map((r) => r[k]))]}
            onChange={(v) => {
              F({ ...filter, [k]: v });
              P(0);
            }}
          />
        ))}
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              {keys.map((k) => (
                <th key={k}>
                  <button
                    onClick={() => {
                      order([k, k === sort ? -dir : 1]);
                      P(0);
                    }}
                  >
                    {columns[k]}{" "}
                    {sort === k ? (
                      dir === 1 ? (
                        "↑"
                      ) : (
                        "↓"
                      )
                    ) : (
                      <ArrowUpDown size={11} />
                    )}
                  </button>
                </th>
              ))}
              {action && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {result.slice(current * size, (current + 1) * size).map((r, i) => (
              <tr key={r.id ?? i}>
                {keys.map((k) => (
                  <td key={k}>
                    {k === "company" && link ? (
                      <Link to={"/platform/companies/" + r.id}>
                        <b aria-hidden="true">
                          {r.company
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </b>
                        {r.company}
                      </Link>
                    ) : ["seatUsage", "storage", "api"].includes(k) ? (
                      <Meter value={r[k]} />
                    ) : ["status", "priority", "subscription"].includes(k) ? (
                      <span className="pf-badge" data-value={r[k]}>
                        {r[k]}
                      </span>
                    ) : (
                      fmt(r[k])
                    )}
                  </td>
                ))}
                {action && <td>{action(r)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!result.length && <p>No matching entries. Try changing your filters.</p>}
      {result.length > size && (
        <footer>
          <button disabled={!current} onClick={() => P(current - 1)}>
            Previous
          </button>{" "}
          {current + 1} / {Math.ceil(result.length / size)}{" "}
          <button
            disabled={(current + 1) * size >= result.length}
            onClick={() => P(current + 1)}
          >
            Next
          </button>
        </footer>
      )}
    </section>
  );
}
export function Dialog({ title, close, children, drawer }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className={drawer ? "pf-drawer" : ""} onCancel={close}>
      <div className="pf-row">
        <h3>{title}</h3>
        <button aria-label="Close" onClick={close}>
          <X size={17} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
