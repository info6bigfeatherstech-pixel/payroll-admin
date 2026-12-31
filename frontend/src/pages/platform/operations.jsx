import { useState } from "react";
import {
  Stats,
  Chart,
  Table,
  Choice,
  Dates,
  Tabs,
  Dialog,
} from "../../components/platformAdmin/ui";
import { fmt, snapshots } from "../../services/platformMetrics";
import { groups, services, useReport } from "./useReport";
import { Subscription } from "./monitoring";
function counts(rows, key, values) {
  return Object.fromEntries(
    values.map((v) => [v, rows.filter((r) => r[key] === v).length]),
  );
}
function Fields({ values, update, labels = {} }) {
  return (
    <div className="pf-fields">
      {Object.entries(values).map(([key, value]) => (
        <label key={key}>
          {labels[key] || key}{" "}
          <input
            type={
              typeof value === "boolean"
                ? "checkbox"
                : typeof value === "number"
                  ? "number"
                  : key.includes("email")
                    ? "email"
                    : "text"
            }
            required={typeof value !== "boolean" && key !== "Announcement"}
            min={["monthly", "annual"].includes(key) ? 0 : 1}
            max={key.includes("%") ? 100 : undefined}
            checked={typeof value === "boolean" ? value : undefined}
            value={value}
            onChange={(e) =>
              update({
                ...values,
                [key]:
                  e.target.type === "checkbox"
                    ? e.target.checked
                    : e.target.type === "number"
                      ? Number(e.target.value)
                      : e.target.value,
              })
            }
          />
        </label>
      ))}
    </div>
  );
}
const labels = {
  monthly: "Monthly ₹",
  annual: "Annual ₹",
  employees: "Max employees",
  seats: "Max users",
  database: "Database GB",
  documents: "Documents GB",
  requests: "Requests / month",
  modules: "Included modules",
  name: "Plan name",
  status: "Status",
};
export function Plans({ data, rows, save }) {
  const [editor, E] = useState(null);
  function open(plan) {
    E({
      id: plan?.id,
      values: Object.fromEntries(
        Object.keys(labels).map((k) => [
          k,
          plan?.[k] ??
            (k === "status"
              ? "Active"
              : k === "name" || k === "modules"
                ? ""
                : 1),
        ]),
      ),
    });
  }
  return (
    <>
      <div className="pf-row">
        <button className="primary" onClick={() => open()}>
          + Create plan
        </button>
      </div>
      <div className="pf-grid">
        {data.plans.map((p) => (
          <section key={p.id}>
            <div className="pf-row">
              <h3>{p.name}</h3>
              <span className="pf-badge">{p.status}</span>
              <button onClick={() => open(p)}>Edit</button>
            </div>
            <strong>₹{fmt(p.monthly)} / mo</strong>
            <p>₹{fmt(p.annual)} annually</p>
            <details>
              <summary>View plan limits & modules</summary>
              <dl>
                {Object.keys(labels)
                  .slice(2, -2)
                  .map((k) => (
                    <div key={k}>
                      <dt>{labels[k]}</dt>
                      <dd>{fmt(p[k])}</dd>
                    </div>
                  ))}
              </dl>
            </details>
          </section>
        ))}
      </div>
      <Stats
        values={counts(rows, "subscription", [
          "Active",
          "Expiring",
          "Expired",
          "Trial",
        ])}
      />
      <Chart title="Subscription distribution" data={groups(rows)} bars />
      <Subscription data={data} rows={rows} />
      {editor && (
        <Dialog
          title={editor.id ? "Edit plan" : "Create plan"}
          close={() => E(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save("plans", {
                ...editor.values,
                id: editor.id ?? crypto.randomUUID(),
              });
              E(null);
            }}
          >
            <Fields
              labels={labels}
              values={editor.values}
              update={(values) => E({ ...editor, values })}
            />
            <footer>
              <button className="primary">Save plan</button>
            </footer>
          </form>
        </Dialog>
      )}
    </>
  );
}
export function Alerts({ data, save }) {
  return (
    <>
      <Stats
        values={{
          ...counts(
            data.alerts.filter((a) => a.status !== "Resolved"),
            "priority",
            ["Critical", "Warning", "Informational"],
          ),
          ...counts(data.alerts, "status", ["Resolved"]),
        }}
      />
      <Table
        title="Alerts"
        rows={data.alerts}
        filters={["priority", "status"]}
        columns={{
          priority: "Severity",
          company: "Company",
          description: "Alert",
          date: "Triggered",
          status: "Status",
          action: "Recommended action",
        }}
        action={(a) =>
          a.status === "Resolved" ? (
            "Closed"
          ) : (
            <>
              {a.status === "Unread" && (
                <button
                  onClick={() => save("alerts", { ...a, status: "Read" })}
                >
                  Mark read
                </button>
              )}{" "}
              <button
                onClick={() => save("alerts", { ...a, status: "Resolved" })}
              >
                Resolve
              </button>
            </>
          )
        }
      />
    </>
  );
}
export function Security({ data }) {
  const tabs = {
    "Login History": "Login",
    "Platform Activity": "Export",
    "Admin Actions": "Admin",
    "Security Events": "Security",
    "Session Overview": "Session",
  };
  const [tab, T] = useState("Login History"),
    [range, R] = useState(data.period);
  const list = data.audit.filter(
    (a) => a.time.slice(0, 10) >= range.from && a.time.slice(0, 10) <= range.to,
  );
  const logins = list.filter((a) => a.type === "Login");
  return (
    <>
      <div className="pf-row">
        <Dates
          range={range}
          set={R}
          min={data.period.from}
          max={data.period.to}
        />
      </div>
      <Stats
        values={{
          "Login attempts": logins.length,
          ...counts(logins, "status", ["Success", "Failed"]),
          Suspicious: list.filter((r) => r.status === "Flagged").length,
          "Active sessions": list.filter((r) => r.status === "Active").length,
          "Security alerts": data.alerts.filter(
            (a) =>
              a.description.includes("sign-in") &&
              a.status !== "Resolved" &&
              a.date >= range.from &&
              a.date <= range.to,
          ).length,
        }}
      />
      <Tabs items={Object.keys(tabs)} value={tab} set={T} />
      <Table
        key={tab}
        title={tab}
        rows={list.filter((a) => a.type === tabs[tab])}
        filters={["company", "user", "activity", "status"]}
        columns={{
          time: "Timestamp",
          user: "User",
          company: "Company",
          activity: "Activity",
          type: "Action type",
          ip: "IP address",
          status: "Status",
        }}
      />
    </>
  );
}
export function Support({ data, save }) {
  const [id, I] = useState(null);
  const ticket = data.tickets.find((t) => t.id === id);
  const resolved = data.tickets.filter((t) => t.status === "Resolved");
  const statuses = ["Open", "In progress", "Resolved"];
  function update(key, value) {
    save("tickets", {
      ...ticket,
      [key]: value,
      history: [...ticket.history, key + " → " + value],
    });
  }
  return (
    <>
      <Stats
        values={{
          Tickets: data.tickets.length,
          ...counts(data.tickets, "status", statuses),
          ...counts(data.tickets, "priority", ["High"]),
          "Avg resolution": resolved.length
            ? (
                resolved.reduce((s, r) => s + r.hours, 0) / resolved.length
              ).toFixed(1) + " h"
            : "—",
        }}
      />
      <Table
        title="Support queue"
        rows={data.tickets}
        filters={["status", "priority"]}
        columns={{
          id: "Ticket",
          company: "Company",
          subject: "Subject",
          category: "Category",
          priority: "Priority",
          agent: "Assigned to",
          created: "Created",
          status: "Status",
        }}
        action={(r) => <button onClick={() => I(r.id)}>Details</button>}
      />
      {ticket && (
        <Dialog
          drawer
          title={ticket.id + " · " + ticket.company}
          close={() => I(null)}
        >
          <div className="space-y-4">
            <h3>{ticket.subject}</h3>
            <p>{ticket.description}</p>
            <div className="pf-row">
              {Object.entries({
                status: statuses,
                priority: ["High", "Normal", "Low"],
                agent: data.agents,
              }).map(([k, options]) => (
                <label key={k}>
                  {k}{" "}
                  <Choice
                    label={k}
                    options={options}
                    value={ticket[k]}
                    onChange={(v) => update(k, v)}
                  />
                </label>
              ))}
            </div>
            {["history", "notes"].map((k) => (
              <section key={k}>
                <h3>
                  {k === "notes" ? "Internal notes" : "Conversation & changes"}
                </h3>
                {ticket[k].map((n, i) => (
                  <p key={i}>{n}</p>
                ))}
                <form
                  className="pf-row mt-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.target.elements.message;
                    if (input.value.trim())
                      save("tickets", {
                        ...ticket,
                        [k]: [...ticket[k], input.value.trim()],
                      });
                    input.value = "";
                  }}
                >
                  <input name="message" aria-label={k} required />
                  <button>{k === "notes" ? "Add note" : "Reply"}</button>
                </form>
              </section>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
}
export function Settings({ data, save }) {
  const [values, V] = useState(data.settings),
    [saved, S] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        save("settings", values);
        S(true);
      }}
    >
      {Object.entries(values).map(([key, v]) => (
        <section key={key}>
          <h3>{key}</h3>
          <Fields
            values={v}
            update={(next) => {
              V({ ...values, [key]: next });
              S(false);
            }}
          />
        </section>
      ))}
      <footer>
        {saved && "Saved for this demo session"}
        <button className="primary">Save settings</button>
      </footer>
    </form>
  );
}
function download(tables, excel) {
  const escape = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  const file = excel
    ? '<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
      Object.entries(tables)
        .map(
          ([name, rows]) =>
            '<Worksheet ss:Name="' +
            name +
            '"><Table>' +
            rows
              .map(
                (row) =>
                  "<Row>" +
                  row
                    .map(
                      (v) =>
                        '<Cell><Data ss:Type="' +
                        (typeof v === "number" ? "Number" : "String") +
                        '">' +
                        escape(v) +
                        "</Data></Cell>",
                    )
                    .join("") +
                  "</Row>",
              )
              .join("") +
            "</Table></Worksheet>",
        )
        .join("") +
      "</Workbook>"
    : Object.entries(tables)
        .map(
          ([name, rows]) =>
            name +
            "\r\n" +
            rows
              .map((row) =>
                row
                  .map(
                    (v) =>
                      '"' +
                      String(v)
                        .replace(/^[=+@-]/, "'$&")
                        .replaceAll('"', '""') +
                      '"',
                  )
                  .join(","),
              )
              .join("\r\n"),
        )
        .join("\r\n\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([file], { type: excel ? "application/xml" : "text/csv" }),
  );
  a.download = "demo-report." + (excel ? "xml" : "csv");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Analytics({ data, rows }) {
  const { range, selected, filtered, controls } = useReport(data, rows);
  const [interval, I] = useState("Monthly");
  const series = snapshots(data.history, selected, range, interval);
  const modules = services(data, filtered);
  const columns = {
    company: "Company",
    users: "Users",
    database: "Database GB",
    requests: "API requests",
    failed: "Failed",
    revenue: "MRR ₹",
  };
  const performance = {
    label: "Period",
    companies: "Companies",
    registrations: "New",
    users: "Users",
    database: "Database GB",
    requests: "API requests",
    revenue: "MRR ₹",
  };
  function sheet(list, keys) {
    return [
      Object.values(keys),
      ...list.map((r) => Object.keys(keys).map((k) => r[k])),
    ];
  }
  const tables = {
    Performance: sheet(series, performance),
    Comparison: sheet(filtered, columns),
    Modules: sheet(modules, { label: "Module", value: "Requests" }),
    Subscriptions: sheet(groups(filtered), {
      label: "Plan",
      value: "Companies",
    }),
  };
  return (
    <>
      {controls}
      <div className="pf-row">
        <Tabs items={["Daily", "Weekly", "Monthly"]} value={interval} set={I} />
        <button onClick={() => download(tables, false)}>CSV</button>
        <button onClick={() => download(tables, true)}>Excel XML</button>
        <button onClick={() => window.print()}>Print / PDF</button>
      </div>
      <p>
        {interval} · {range.from} — {range.to} ·{" "}
        {selected.length === 1 ? selected[0].company : "All companies"}
      </p>
      <div className="pf-grid">
        {["companies", "users", "database", "requests", "revenue"].map((k) => (
          <Chart key={k} title={performance[k]} data={series} keys={[k]} />
        ))}
        <Chart title="Module usage" data={modules} bars />
        <Chart title="Subscriptions" data={groups(filtered)} bars />
      </div>
      <Table
        title="Platform performance"
        rows={series}
        columns={performance}
        size={200}
      />
      <Table
        link
        title="Resource comparison"
        rows={filtered}
        columns={columns}
        size={100}
      />
    </>
  );
}
