# Payroll Management System

A frontend payroll and workforce management application built with React and Tailwind CSS. It includes role-based Admin, HR, and Employee workspaces for exploring employee records, attendance, tasks, leave requests, and payroll information.

## Features

### Admin and HR workspace

- Dashboard with workforce, attendance, task, leave, and payroll summaries.
- Employee records with add, edit, view, and employee history screens.
- Attendance records, monthly employee history, and attendance correction requests.
- Task assignment and status tracking.
- Leave request management.
- Payroll and monthly salary records, including employee payslips.
- Reports and workspace settings.

### Employee workspace

- Personal profile with contact and employment details, profile completion, emergency contact, and document uploads.
- My Tasks with task status updates and comments.
- Team page with department colleagues and shared tasks.
- Leave request submission and request history.
- Self History with month selection, attendance calendar, and attendance and leave records.
- Dashboard with attendance, tasks, leaves, and payslips.
- Self-attendance interface for a selfie and device location based check-in demo.

## Tech stack

- React 18
- JavaScript (ES modules)
- Tailwind CSS 3
- React Router DOM
- Lucide React
- Recharts
- Vite

## Requirements

- Node.js with npm
- A modern web browser

## Getting started

Clone the repository and enter the project directory:

```bash
git clone https://github.com/info6bigfeatherstech-pixel/payroll-admin.git
cd payroll-admin
```

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Available scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Demo data and limitations

This repository currently provides a frontend demo with sample employee, attendance, task, leave, and payroll data. Workspace updates and uploaded documents are stored in the browser, so they are local to that browser and are not shared with other users.

The self-attendance screen is a UI/demo flow. It does not perform biometric matching or connect to an office biometric device. The project does not yet include a backend API, database, production authentication, or server-side authorization. Do not use the demo data or browser storage as a production payroll or attendance system.

## License

This project is intended for learning and development. No separate license file is currently included.
