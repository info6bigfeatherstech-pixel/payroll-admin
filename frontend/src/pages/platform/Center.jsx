import { useState } from "react";
import { Link, useParams, Outlet, useOutletContext } from "react-router-dom";
import { demo } from "../../data/platformAdmin/demo";
import { selectCompanies } from "../../services/platformMetrics";
import {
  Overview,
  Companies,
  Database,
  Services,
  Users,
  Infrastructure,
  Detail,
} from "./monitoring";
import {
  Plans,
  Analytics,
  Alerts,
  Security,
  Support,
  Settings,
} from "./operations";
const pages = {
  "": Overview,
  companies: Companies,
  database: Database,
  services: Services,
  licenses: Users,
  infrastructure: Infrastructure,
  plans: Plans,
  analytics: Analytics,
  alerts: Alerts,
  security: Security,
  support: Support,
  settings: Settings,
};
export function PlatformSource() {
  const [source, set] = useState(demo);
  function save(key, value) {
    set((prev) => {
      const list = prev[key];
      return {
        ...prev,
        [key]:
          key === "settings"
            ? value
            : list.some((r) => r.id === value.id)
              ? list.map((r) => (r.id === value.id ? value : r))
              : [...list, value],
      };
    });
  }
  const rows = selectCompanies(source);
  const enrich = (list) =>
    list.map((r) => ({
      ...r,
      company: rows.find((c) => c.id === r.companyId)?.company || "Platform",
    }));
  const data = {
    ...source,
    history: source.history.map((r) =>
      r.date >= source.period.from
        ? { ...r, revenue: rows.find((c) => c.id === r.companyId).revenue }
        : r,
    ),
    alerts: enrich(source.alerts),
    tickets: enrich(source.tickets),
    audit: enrich(source.audit).sort((a, b) => b.time.localeCompare(a.time)),
    renewals: enrich(source.renewals),
  };
  return <Outlet context={{ data, rows, save }} />;
}
export default function Center({ section }) {
  const props = useOutletContext();
  const { id } = useParams();
  const Page = id ? Detail : pages[section.slug];
  return (
    <div className="pf space-y-5">
      <div className="pf-row">
        <Link to="/platform">Platform</Link> /{" "}
        <Link to={section.path}>{section.name}</Link>
        <span className="pf-badge ml-auto">
          DEMO DATA · {props.data.period.to}
        </span>
      </div>
      <div className="pf-row">
        <div className="mr-auto">
          <h2>
            {id
              ? props.rows.find((r) => r.id === id)?.company || "Company"
              : section.name}
          </h2>
          <p>
            {id ? "Company usage and account history" : section.description}
          </p>
        </div>
        {!id && ["", "companies"].includes(section.slug) && (
          <Link
            className="pf-btn"
            to={section.slug ? "/platform/directory" : "/platform/live"}
          >
            {section.slug ? "Live directory" : "Live dashboard"} ↗
          </Link>
        )}
      </div>
      <Page key={id || section.path} {...props} id={id} />
    </div>
  );
}
