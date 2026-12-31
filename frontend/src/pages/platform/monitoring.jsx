import { useState } from "react";
import { Link } from "react-router-dom";
import { Stats, Chart, Table, Tabs } from "../../components/platformAdmin/ui";
import {
  fmt,
  sum,
  pct,
  snapshots,
  distribute,
} from "../../services/platformMetrics";
import { groups, services, useReport } from "./useReport";
const usage = {
  company: "Company",
  database: "Database GB",
  storage: "DB utilization",
  documents: "Documents GB",
  requests: "API requests",
  users: "Users",
};
const by = (rows, key) => [...rows].sort((a, b) => b[key] - a[key]);
const breakdown = (rows, key) =>
  rows.map((r) => ({ label: r.company, value: r[key] }));
const months = (data, rows) =>
  snapshots(
    data.history,
    rows,
    { from: data.start, to: data.period.to },
    "Monthly",
  );
export function Overview({ data, rows }) {
  const monthly = months(data, rows);
  const risks = rows.filter(
    (r) =>
      Math.max(
        r.storage,
        r.api,
        r.seatUsage,
        pct(r.documents, r.limits.documents),
      ) >= data.settings.System["Warning threshold (%)"],
  );
  const app = data.infrastructure["Application server"];
  return (
    <>
      <Stats
        values={{
          "Registered companies": rows.length,
          "Active companies": rows.filter((c) => c.status === "Active").length,
          Suspended: rows.filter((c) => c.status === "Suspended").length,
          Employees: sum(rows, "employees"),
          "Active users": sum(rows, "active"),
          "Database GB": sum(rows, "database"),
          "Documents GB": sum(rows, "documents"),
          "API requests": sum(rows, "requests"),
          "MRR ₹": sum(rows, "revenue"),
          Infrastructure: app.Health,
          Uptime: app.Uptime,
          "Near limits": risks.length,
        }}
      />
      <div className="pf-grid">
        <Chart title="Storage growth · GB" data={monthly} keys={["database"]} />
        <Chart title="API requests" data={monthly} keys={["requests"]} bars />
      </div>
      <Table
        title="Top 5 by database usage"
        rows={by(rows, "database").slice(0, 5)}
        columns={usage}
        link
      />
      <div className="pf-grid">
        <Chart
          title="New registrations"
          data={monthly}
          keys={["registrations"]}
          bars
        />
        <Chart title="Monthly revenue · ₹" data={monthly} keys={["revenue"]} />
        <Chart title="Subscription distribution" data={groups(rows)} bars />
        <Chart title="Service requests" data={services(data, rows)} bars />
      </div>
      <Table
        title="Approaching limits"
        rows={risks}
        columns={{
          company: "Company",
          storage: "Database",
          api: "API",
          seatUsage: "Seats",
          documents: "Documents GB",
        }}
        link
      />
      <div className="pf-grid">
        <Table
          title="Recent company registrations"
          rows={rows
            .slice()
            .sort((a, b) => b.registered.localeCompare(a.registered))
            .slice(0, 5)}
          columns={{ company: "Company", registered: "Registered" }}
          link
        />
        <Table
          title="Critical alerts"
          rows={data.alerts.filter(
            (a) => a.priority === "Critical" && a.status !== "Resolved",
          )}
          columns={{ company: "Company", description: "Alert" }}
        />
      </div>
      <Table
        title="Recent platform activities"
        rows={data.audit.slice(0, 5)}
        columns={{
          time: "Timestamp",
          company: "Company",
          activity: "Activity",
          status: "Status",
        }}
      />
    </>
  );
}
export function Companies({ rows }) {
  return (
    <Table
      title="Company directory"
      rows={rows}
      link
      columns={{
        company: "Company",
        id: "Company ID",
        industry: "Industry",
        registered: "Registered",
        status: "Status",
        plan: "Plan",
        employees: "Employees",
        active: "Active users",
        ...usage,
        last: "Last activity",
      }}
      filters={["status", "plan", "industry"]}
    />
  );
}
export function Database({ data, rows, detail }) {
  const daily = snapshots(data.history, rows, data.period),
    monthly = months(data, rows);
  const used = sum(rows, "database"),
    capacity = detail ? rows[0].limits.database : data.capacity;
  const nearLimit = rows.filter(
    (c) => c.storage >= data.settings.System["Warning threshold (%)"],
  );
  const growth = monthly.map((r, i) => ({
    ...r,
    growth: i ? +(r.database - monthly[i - 1].database).toFixed(2) : 0,
  }));
  return (
    <>
      <Stats
        values={{
          [detail ? "Plan capacity GB" : "PostgreSQL capacity GB"]: capacity,
          "Near storage limit": nearLimit.length,
          "Database size GB": used,
          Records: sum(rows, "records"),
          "Avg growth GB/mo": +(
            sum(growth, "growth") / Math.max(1, growth.length - 1)
          ).toFixed(2),
          "Active connections": sum(rows, "connections"),
          Utilization: pct(used, capacity) + "%",
        }}
      />
      <div className="pf-grid">
        <Chart title="Daily storage · GB" data={daily} keys={["database"]} />
        <Chart
          title="Monthly storage · GB"
          data={monthly}
          keys={["database"]}
        />
        <Chart
          title="Storage by company · GB"
          data={breakdown(rows, "database")}
          bars
        />
        <Chart
          title="Growth · GB per month"
          data={growth.slice(1)}
          keys={["growth"]}
          bars
        />
      </div>
      <Table
        link
        title="Database consumption"
        rows={by(rows, "database").map((r) => ({
          ...r,
          quota: r.limits.database,
          status:
            r.storage >= 100
              ? "Exceeded"
              : nearLimit.includes(r)
                ? "Warning"
                : "Healthy",
        }))}
        filters={["status"]}
        columns={{
          company: "Company",
          database: "Used GB",
          quota: "Limit GB",
          status: "Status",
          storage: "Utilization",
          records: "Records",
          connections: "Connections",
        }}
      />
      <div className="pf-grid">
        <Table
          title="Table breakdown"
          rows={distribute(
            data.tables,
            sum(rows, "records"),
            data.tableWeights,
          )}
          columns={{ label: "Table", value: "Records" }}
        />
        <Table
          title="Growth history"
          rows={growth.slice(1)}
          columns={{ label: "Month", database: "Size GB", growth: "Change GB" }}
        />
      </div>
    </>
  );
}
export function Services({ data, rows }) {
  const { range, selected, filtered, controls } = useReport(data, rows);
  const requests = sum(filtered, "requests"),
    failed = sum(filtered, "failed");
  const daily = snapshots(data.history, selected, range);
  const modules = services(data, filtered);
  return (
    <>
      {controls}
      <Stats
        values={{
          "API requests": requests,
          Successful: requests - failed,
          Failed: failed,
          "Mean response ms": requests
            ? Math.round(
                filtered.reduce((s, c) => s + c.requests * c.latency, 0) /
                  requests,
              )
            : "—",
          "Peak req/min": sum(filtered, "peak"),
          "Error rate": pct(failed, requests) + "%",
        }}
      />
      <div className="pf-grid">
        <Chart title="Daily requests" data={daily} keys={["requests"]} />
        <Chart
          title="Monthly consumption"
          data={snapshots(data.history, selected, range, "Monthly")}
          keys={["requests"]}
          bars
        />
        <Chart
          title="Company requests"
          data={breakdown(filtered, "requests")}
          bars
        />
        <Chart title="Module consumption" data={modules} bars />
        <Chart
          title="Request outcomes"
          data={[
            { label: "Success", value: requests - failed },
            { label: "Failed", value: failed },
          ]}
          bars
        />
      </div>
      <Table
        title="API consumption"
        link
        rows={filtered}
        columns={{
          company: "Company",
          requests: "Requests",
          failed: "Failed",
          latency: "Response ms",
        }}
      />
      <div className="pf-grid">
        <Table
          title="Most used services"
          rows={by(modules, "value")}
          columns={{ label: "Module", value: "Requests" }}
        />
        <Table
          title="Error history"
          rows={daily}
          columns={{ label: "Date", failed: "Failures" }}
        />
      </div>
    </>
  );
}
export function Users({ data, rows }) {
  return (
    <>
      <Stats
        values={{
          Registered: sum(rows, "users"),
          Active: sum(rows, "active"),
          Inactive: sum(rows, "users") - sum(rows, "active"),
          "Licensed seats": sum(rows, "seats"),
          Occupied: sum(rows, "users"),
          Available: sum(rows, "available"),
          "Over limit": rows.filter((r) => r.users > r.seats).length,
        }}
      />
      <div className="pf-grid">
        <Chart title="User growth" data={months(data, rows)} keys={["users"]} />
        <Chart title="Users by company" data={breakdown(rows, "users")} bars />
      </div>
      <Table
        title="License utilization"
        rows={rows.map((r) => ({
          ...r,
          status: r.users > r.seats ? "Over limit" : r.subscription,
        }))}
        link
        columns={{
          company: "Company",
          plan: "Plan",
          seats: "Seats",
          users: "Used",
          available: "Available",
          seatUsage: "Utilization",
          expiry: "Expires",
          status: "Status",
        }}
        filters={["plan", "status"]}
      />
    </>
  );
}
export function Infrastructure({ data, rows }) {
  const db = data.infrastructure.PostgreSQL;
  return (
    <>
      <p>DEMO DATA · Simulated infrastructure readings</p>
      <div className="pf-grid">
        {Object.entries(data.infrastructure).map(([k, v]) => (
          <section key={k}>
            <h3>{k}</h3>
            <Stats
              values={
                k === "PostgreSQL"
                  ? {
                      ...v,
                      Connections: sum(rows, "connections"),
                      Pool:
                        pct(sum(rows, "connections"), db["Pool capacity"]) +
                        "%",
                      Storage: pct(sum(rows, "database"), data.capacity) + "%",
                    }
                  : v
              }
            />
          </section>
        ))}
        {[["CPU", "RAM"], ["Connections"], ["Memory"], ["Latency"]].map(
          (keys, i) => (
            <Chart
              key={i}
              title={
                [
                  "CPU & RAM %",
                  "Database connections",
                  "Redis memory %",
                  "API response ms",
                ][i]
              }
              data={data.telemetry}
              keys={keys}
            />
          ),
        )}
      </div>
    </>
  );
}
export function Subscription({ rows, data }) {
  return (
    <>
      <Table
        title="Subscriptions"
        rows={rows}
        link
        columns={{
          company: "Company",
          plan: "Plan",
          subscription: "Status",
          expiry: "Expires",
          revenue: "MRR ₹",
          seats: "Seats",
        }}
        filters={["subscription", "plan"]}
      />
      <Table
        title="Renewal history"
        rows={data.renewals.filter((r) =>
          rows.some((c) => c.id === r.companyId),
        )}
        columns={{ company: "Company", date: "Date", result: "Result" }}
      />
    </>
  );
}
export function Detail({ rows, data, id }) {
  const tabs = [
    "Overview",
    "Database Usage",
    "Service Usage",
    "Users",
    "Subscription",
    "Activity Logs",
  ];
  const [tab, set] = useState(tabs[0]);
  const c = rows.find((r) => r.id === id);
  if (!c)
    return (
      <Link to="/platform/companies">
        Company unavailable · Back to companies
      </Link>
    );
  const props = { rows: [c], data, detail: true };
  return (
    <>
      <p>
        {c.id} · {c.industry} · Registered {c.registered} · {c.status}
      </p>
      <Tabs items={tabs} value={tab} set={set} />
      {tab === tabs[0] && (
        <>
          <Stats
            values={{
              Employees: c.employees,
              "Active users": c.active,
              "Database GB": c.database,
              "Documents GB": c.documents,
              "API requests": c.requests,
              Plan: c.plan,
            }}
          />
          <section>
            <h3>Plan consumption</h3>
            {["database", "documents", "requests", "users"].map((k) => {
              const max = c.limits[k === "users" ? "seats" : k];
              return (
                <div key={k} className="my-3">
                  <div className="flex justify-between capitalize">
                    {k}{" "}
                    <span>
                      {fmt(c[k])} / {fmt(max)} · {pct(c[k], max)}%
                    </span>
                  </div>
                  <progress
                    className="w-full accent-indigo-600"
                    value={c[k]}
                    max={max}
                  />
                </div>
              );
            })}
          </section>
          <Chart
            title="Monthly storage · GB"
            data={months(data, [c])}
            keys={["database"]}
          />
        </>
      )}
      {tab === tabs[1] && <Database {...props} />}
      {tab === tabs[2] && <Services {...props} />}
      {tab === tabs[3] && <Users {...props} />}
      {tab === tabs[4] && <Subscription {...props} />}
      {tab === tabs[5] && (
        <Table
          title="Activity history"
          rows={data.audit.filter((a) => a.companyId === id)}
          columns={{
            time: "Timestamp",
            user: "User",
            activity: "Activity",
            status: "Status",
          }}
        />
      )}
    </>
  );
}
