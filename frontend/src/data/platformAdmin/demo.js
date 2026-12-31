const modules = [
  "Employee Management",
  "Attendance Management",
  "Leave Management",
  "Payroll",
  "Task Assignment",
  "Reports",
  "Authentication",
  "Document Management",
];
const plans = ["Free", "Starter", "Professional", "Enterprise"].map(
  (name, i) => {
    const monthly = [0, 1499, 5999, 19999][i];
    return {
      id: "p" + i,
      name,
      monthly,
      annual: monthly * 10,
      employees: [25, 150, 600, 3000][i],
      seats: [10, 80, 350, 1500][i],
      database: [1, 10, 50, 200][i],
      documents: [2, 30, 150, 800][i],
      requests: [10000, 100000, 500000, 2000000][i],
      modules: modules.slice(0, [3, 5, 7, 8][i]).join(", "),
      status: "Active",
    };
  },
);
const companies = [
  [
    "Kiteforge Labs",
    "Technology",
    3,
    2120,
    1320,
    186.4,
    526,
    1853020,
    "2025-01-03",
  ],
  ["Birchlane Retail", "Retail", 2, 418, 358, 43.7, 93, 376110, "2025-08-18"],
  [
    "Cobalt Mills",
    "Manufacturing",
    3,
    1340,
    840,
    122.3,
    363,
    1415560,
    "2026-02-14",
  ],
  [
    "Orbitfern Health",
    "Healthcare",
    2,
    526,
    302,
    47.2,
    106,
    462340,
    "2026-04-02",
  ],
  ["Maplejet Cargo", "Logistics", 1, 120, 63, 6.3, 21, 68400, "2026-06-26"],
  [
    "Pinepeak Works",
    "Manufacturing",
    2,
    243,
    162,
    24.5,
    61,
    173520,
    "2026-07-13",
  ],
  ["Cloudwren Studio", "Technology", 1, 76, 54, 8.9, 12, 93700, "2026-09-04"],
  ["Amberlace", "Retail", 0, 18, 8, 0.7, 1, 6310, "2026-10-10"],
  ["Ivorypath Care", "Healthcare", 1, 84, 46, 4.8, 13, 32090, "2026-11-08"],
  ["Mintquay", "Logistics", 0, 12, 6, 0.3, 0.6, 4700, "2026-12-01"],
].map(
  (
    [
      company,
      industry,
      p,
      employees,
      users,
      database,
      documents,
      requests,
      registered,
    ],
    i,
  ) => {
    const suspended = i === 8;
    return {
      id: "PF-" + (1041 + i),
      company,
      industry,
      planId: "p" + p,
      employees,
      users,
      active: suspended ? 0 : Math.floor(users * 0.92),
      database,
      documents,
      requests,
      registered,
      status: suspended ? "Suspended" : "Active",
      subscription: suspended
        ? "Expired"
        : i === 9
          ? "Trial"
          : i === 3
            ? "Expiring"
            : "Active",
      expiry: suspended
        ? "2026-12-20"
        : i === 3
          ? "2027-01-04"
          : "2027-0" + ((i % 6) + 2) + "-12",
      records: Math.round(database * 723400),
      connections: suspended ? 0 : 4 + i * 2,
      latency: 86 + i * 13,
      peak: Math.ceil(requests / 4500),
    };
  },
);
const date = (d) => "2026-12-" + String(d).padStart(2, "0");
const audit = companies.flatMap(({ id }, i) =>
  ["Login", "Export", "Admin", "Security", "Session"].map((type, j) => ({
    companyId: id,
    time: date((i === 8 ? 19 : 31) - j) + " 1" + i + ":25",
    user: "operator" + (i + 1),
    activity: [
      "Dashboard login",
      "Monthly CSV",
      "Updated roles",
      "Unusual login",
      "Browser session",
    ][j],
    type,
    ip: "192.0.2." + (15 + i),
    status:
      j === 4
        ? i === 8
          ? "Ended"
          : "Active"
        : j === 3
          ? "Flagged"
          : !j && i % 4 === 0
            ? "Failed"
            : "Success",
  })),
);
const alerts = [
  [0, "Database near capacity", "Archive old records"],
  [6, "API quota warning", "Review client polling"],
  [1, "Seat limit exceeded", "Upgrade the plan"],
  [3, "Subscription expiring", "Contact billing owner"],
  [null, "High CPU utilization", "Review worker load"],
  [null, "High memory utilization", "Review memory history"],
  [null, "Connection pool warning", "Inspect slow queries"],
  [2, "API failure spike", "Inspect error history"],
  [4, "Suspicious sign-in", "Review security events"],
].map(([index, description, action], i) => ({
  id: i,
  companyId: companies[index]?.id,
  description,
  action,
  priority: ["Warning", "Informational", "Critical"][i % 3],
  date: date(31 - i),
  status: i === 5 ? "Resolved" : "Unread",
}));
const agents = ["Unassigned", "Agent Mira", "Agent Dev"];
const tickets = companies.map(({ id }, i) => ({
  id: "SUP-" + (142 + i),
  companyId: id,
  subject: ["Missing export columns", "Seat upgrade", "Import stalled"][i % 3],
  category: ["Reports", "Billing", "Data"][i % 3],
  description: [
    "The department column is missing from our monthly CSV.",
    "Please add seats before our next renewal.",
    "Employee import stops at 80%.",
  ][i % 3],
  priority: ["High", "Normal", "Low"][i % 3],
  agent: agents[i % 3],
  created: date(30 - i),
  status: ["Open", "In progress", "Resolved"][i % 3],
  hours: i + 2,
  history: ["Customer opened ticket", "Support acknowledged receipt"],
  notes: [],
}));
const settings = {
  General: {
    "Platform name": "PayFlow",
    "Logo URL": "/logo.svg",
    "Platform email": "admin@example.test",
    "Support contact": "help@example.test",
    Timezone: "Asia/Kolkata",
    Currency: "INR",
  },
  Configuration: {
    "Default company plan": "Starter",
    "Default user role": "Employee",
    "Date format": "DD/MM/YYYY",
    Language: "English",
  },
  Notifications: {
    Email: true,
    "Usage warnings": true,
    "Subscription reminders": true,
    "Security notices": true,
  },
  System: {
    "Maintenance mode": false,
    Announcement: "Scheduled maintenance on Sunday",
    "Warning threshold (%)": 85,
  },
  Administration: {
    "Admin name": "Demo Admin",
    "Admin email": "admin@example.test",
    "Activity digest": true,
  },
};
const infrastructure = {
  "Application server": {
    CPU: "42%",
    RAM: "64%",
    Uptime: "99.98%",
    Throughput: "18 req/s",
    Health: "Healthy",
  },
  PostgreSQL: { Status: "Online", "Pool capacity": 180, "Query time": "12 ms" },
  Redis: {
    Status: "Online",
    Memory: "48%",
    "Cache hits": "97.4%",
    Misses: 642,
    Clients: 32,
  },
  "Background jobs": {
    Total: 1540,
    Completed: 1510,
    Failed: 4,
    Pending: 26,
    "Processing time": "320 ms",
  },
};
const telemetry = [24, 39, 32, 56, 48, 63, 51, 42].map((CPU, i) => ({
  label: 16 + i + ":00",
  CPU,
  RAM: 50 + 2 * i,
  Memory: 34 + 2 * i,
  Latency: 80 + CPU,
  Connections: 67 + 8 * i,
}));
// Daily snapshots with exact month-end totals. Requests and failures are daily flows.
const history = companies.flatMap((c, i) => {
  const rows = [];
  for (let month = 7; month <= 12; month++) {
    const days = new Date(Date.UTC(2026, month, 0)).getUTCDate();
    const start = c.registered.startsWith(
      "2026-" + String(month).padStart(2, "0"),
    )
      ? Number(c.registered.slice(-2))
      : 1;
    const end = i === 8 && month === 12 ? 20 : days;
    let prev = 0;
    for (let day = start; day <= days; day++) {
      const date = new Date(Date.UTC(2026, month - 1, day))
        .toISOString()
        .slice(0, 10);
      if (date < c.registered) continue;
      const fraction = Math.min(1, (day - start + 1) / (end - start + 1));
      const growth = (13 - month - fraction) * 0.035;
      const volume = Math.round(
        c.requests * (1 - (12 - month) * 0.07) * fraction,
      );
      const requests = volume - prev;
      prev = volume;
      rows.push({
        date,
        companyId: c.id,
        database: c.database * (1 - growth),
        users: Math.round(c.users * (1 - growth)),
        requests,
        failed: Math.round(requests * (0.003 + ((day + i) % 5) * 0.001)),
        revenue:
          month === 12 && ["Expired", "Trial"].includes(c.subscription)
            ? 0
            : plans[Number(c.planId.slice(1))].monthly,
      });
    }
  }
  return rows;
});
export const demo = {
  start: "2026-07-01",
  moduleWeights: [15, 39, 9, 8, 4, 6, 14, 5],
  tableWeights: [55, 22, 13, 4, 6],
  companies,
  plans,
  history,
  modules,
  audit,
  alerts,
  tickets,
  agents,
  settings,
  infrastructure,
  telemetry,
  capacity: 750,
  period: { from: date(1), to: date(31) },
  tables: ["Punches", "Attendance", "Audit", "Employees", "Leaves"],
  renewals: companies
    .filter((c) => c.registered < "2026-12" && c.planId !== "p0")
    .map((c, i) => ({
      companyId: c.id,
      date: date(i + 1),
      result: c.subscription === "Expired" ? "Failed" : "Paid",
    })),
};
