export const initialTasks = [
  {
    id: 1,
    title: "Complete Monthly Sales Report",
    description: "Prepare and submit the monthly sales performance report.",

    assignmentType: "individual",
    employeeId: "EMP001",
    employeeName: "Rahul Sharma",
    department: "Sales",

    assignedEmployees: [
      {
        id: "EMP001",
        name: "Rahul Sharma",
        department: "Sales",
      },
    ],
    teamLeaderId: "EMP001",

    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-25",
    assignedDate: "2026-12-20",

    progress: 50,

    checklist: [
      { id: 1, title: "Collect monthly sales data", completed: true },
      { id: 2, title: "Analyze sales performance", completed: true },
      { id: 3, title: "Prepare final report", completed: false },
      { id: 4, title: "Submit report to management", completed: false },
    ],

    comments: [
      {
        id: 1,
        author: "Rahul Sharma",
        text: "Sales data collection is complete. Working on the final report.",
        date: "2026-12-21",
      },
    ],

    activity: [
      {
        id: 1,
        message: "Task assigned to Rahul Sharma",
        date: "2026-12-20",
      },
      {
        id: 2,
        message: "Task progress updated to 50%",
        date: "2026-12-21",
      },
    ],
  },

  {
    id: 2,
    title: "Update Employee Records",
    description: "Review and update employee information in the system.",

    assignmentType: "individual",
    employeeId: "EMP002",
    employeeName: "Priya Verma",
    department: "HR",

    assignedEmployees: [
      {
        id: "EMP002",
        name: "Priya Verma",
        department: "HR",
      },
    ],
    teamLeaderId: "EMP002",

    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-27",
    assignedDate: "2026-12-21",

    progress: 0,

    checklist: [
      { id: 1, title: "Review employee information", completed: false },
      { id: 2, title: "Verify contact details", completed: false },
      { id: 3, title: "Update employee records", completed: false },
    ],

    comments: [],

    activity: [
      {
        id: 1,
        message: "Task assigned to Priya Verma",
        date: "2026-12-21",
      },
    ],
  },

  {
    id: 3,
    title: "Prepare Payroll Documents",
    description: "Verify salary details and prepare payroll documentation.",

    assignmentType: "individual",
    employeeId: "EMP003",
    employeeName: "Amit Kumar",
    department: "Finance",

    assignedEmployees: [
      {
        id: "EMP003",
        name: "Amit Kumar",
        department: "Finance",
      },
    ],
    teamLeaderId: "EMP003",

    priority: "High",
    status: "Completed",
    dueDate: "2026-12-22",
    assignedDate: "2026-12-18",

    progress: 100,

    checklist: [
      { id: 1, title: "Verify salary details", completed: true },
      { id: 2, title: "Review deductions", completed: true },
      { id: 3, title: "Prepare payroll documents", completed: true },
      { id: 4, title: "Submit payroll records", completed: true },
    ],

    comments: [
      {
        id: 1,
        author: "Amit Kumar",
        text: "Payroll documents have been verified and submitted.",
        date: "2026-12-22",
      },
    ],

    activity: [
      {
        id: 1,
        message: "Task assigned to Amit Kumar",
        date: "2026-12-18",
      },
      {
        id: 2,
        message: "Task marked as completed",
        date: "2026-12-22",
      },
    ],
  },

  {
    id: 4,
    title: "Check Inventory Records",
    description: "Verify available inventory and update stock records.",

    assignmentType: "individual",
    employeeId: "EMP004",
    employeeName: "Neha Singh",
    department: "Operations",

    assignedEmployees: [
      {
        id: "EMP004",
        name: "Neha Singh",
        department: "Operations",
      },
    ],
    teamLeaderId: "EMP004",

    priority: "Low",
    status: "Pending",
    dueDate: "2026-12-29",
    assignedDate: "2026-12-21",

    progress: 0,

    checklist: [
      { id: 1, title: "Review current stock", completed: false },
      { id: 2, title: "Verify inventory records", completed: false },
      { id: 3, title: "Update stock information", completed: false },
    ],

    comments: [],

    activity: [
      {
        id: 1,
        message: "Task assigned to Neha Singh",
        date: "2026-12-21",
      },
    ],
  },

  {
    id: 5,
    title: "Client Follow-up",
    description: "Contact pending clients and update follow-up status.",

    assignmentType: "individual",
    employeeId: "EMP005",
    employeeName: "Vikash Gupta",
    department: "Sales",

    assignedEmployees: [
      {
        id: "EMP005",
        name: "Vikash Gupta",
        department: "Sales",
      },
    ],
    teamLeaderId: "EMP005",

    priority: "Medium",
    status: "In Progress",
    dueDate: "2026-12-26",
    assignedDate: "2026-12-20",

    progress: 50,

    checklist: [
      { id: 1, title: "Review pending client list", completed: true },
      { id: 2, title: "Contact clients", completed: true },
      { id: 3, title: "Record client responses", completed: false },
      { id: 4, title: "Update follow-up status", completed: false },
    ],

    comments: [
      {
        id: 1,
        author: "Vikash Gupta",
        text: "Initial client calls are completed. Follow-ups are in progress.",
        date: "2026-12-21",
      },
    ],

    activity: [
      {
        id: 1,
        message: "Task assigned to Vikash Gupta",
        date: "2026-12-20",
      },
      {
        id: 2,
        message: "Client follow-up process started",
        date: "2026-12-21",
      },
    ],
  },
  {
    id: 6,
    title: "Development Sprint Planning",
    description: "Coordinate the upcoming sprint, confirm priorities, and agree on the delivery plan.",
    assignmentType: "team",
    employeeId: "EMP001",
    employeeName: "Rahul Sharma",
    department: "Development",
    assignedEmployees: [
      { id: "EMP001", name: "Rahul Sharma", department: "Development" },
      { id: "EMP011", name: "Aarav Mehta", department: "Development" },
      { id: "EMP012", name: "Isha Kapoor", department: "Development" },
    ],
    teamLeaderId: "EMP001",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-30",
    assignedDate: "2026-12-21",
    progress: 35,
    checklist: [
      { id: 1, title: "Review open sprint items", completed: true },
      { id: 2, title: "Confirm task owners", completed: true },
      { id: 3, title: "Agree delivery milestones", completed: false },
      { id: 4, title: "Share sprint plan", completed: false },
    ],
    comments: [
      { id: 1, author: "Rahul Sharma", text: "I have started reviewing the open sprint items with the team.", date: "2026-12-22" },
    ],
    activity: [
      { id: 1, message: "Task assigned to the Development team", date: "2026-12-21" },
      { id: 2, message: "Sprint planning started", date: "2026-12-22" },
    ],
  },
  {
    id: 7,
    title: "Prepare Sprint Demo",
    description: "Prepare the feature walkthrough and demo notes for the next sprint review.",
    assignmentType: "individual",
    employeeId: "EMP001",
    employeeName: "Rahul Sharma",
    department: "Development",
    assignedEmployees: [{ id: "EMP001", name: "Rahul Sharma", department: "Development" }],
    teamLeaderId: "EMP001",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-12-27",
    assignedDate: "2026-12-22",
    progress: 0,
    checklist: [
      { id: 1, title: "Select features for the demo", completed: false },
      { id: 2, title: "Prepare walkthrough notes", completed: false },
      { id: 3, title: "Test the demo flow", completed: false },
    ],
    comments: [],
    activity: [{ id: 1, message: "Task assigned to Rahul Sharma", date: "2026-12-22" }],
  },
];

export const employeesForTasks = [
  {
    id: "EMP001",
    name: "Rahul Sharma",
    department: "Development",
  },
  {
    id: "EMP002",
    name: "Priya Verma",
    department: "HR",
  },
  {
    id: "EMP003",
    name: "Amit Kumar",
    department: "Finance",
  },
  {
    id: "EMP004",
    name: "Neha Singh",
    department: "Operations",
  },
  {
    id: "EMP005",
    name: "Vikash Gupta",
    department: "Sales",
  },
  {
    id: "EMP011",
    name: "Aarav Mehta",
    department: "Development",
  },
  {
    id: "EMP012",
    name: "Isha Kapoor",
    department: "Development",
  },
];
