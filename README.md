# TaskFlow — MERN Task Management App

A full-stack task management application built with MongoDB, Express, React and Node.js. Users can register, sign in, create tasks, update task status and priority, search/filter tasks, and view a dashboard.

## Features
- JWT authentication with bcrypt password hashing
- Create, read, update and delete tasks
- Task status: Pending, In Progress, Completed
- Priority: Low, Medium, High
- Due dates, search, status and priority filters
- Dashboard summary cards
- Server-side validation and centralized error handling
- Responsive React interface

## Tech stack
- MongoDB + Mongoose
- Node.js + Express
- React + Vite
- JWT, bcryptjs
- CSS (responsive, no UI framework required)

## Project structure
```text
TaskFlow/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── screenshots/
├── .gitignore
└── README.md
```

## Requirements
- Node.js 18 or later
- npm
- MongoDB Atlas account (or a local MongoDB server)

## Setup

### 1. Backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and update:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_unique_random_secret_of_at_least_32_chars
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASSWORD=replace_with_your_smtp_password
SMTP_FROM=TaskFlow <no-reply@example.com>
```
Use a unique `JWT_SECRET` with at least 32 characters. For local MongoDB, `MONGO_URI=mongodb://127.0.0.1:27017/taskflow` can be used.

Password reset email requires all six `SMTP_*` settings. Use the SMTP host and credentials provided by your email provider. Set `SMTP_SECURE=true` for implicit TLS (commonly port 465); with `SMTP_SECURE=false`, TaskFlow requires STARTTLS (commonly port 587). `SMTP_FROM` must be a sender address authorized by your provider. Keep real SMTP credentials in the untracked `.env` or your deployment secret manager; never commit them. If SMTP settings are all omitted, the API can start, but password-reset requests report that the feature is temporarily unavailable. Partial SMTP configuration prevents startup with an error naming the missing variables, not their values.

Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## API endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register user | No |
| POST | `/api/auth/login` | Login | No |
| POST | `/api/auth/forgot-password` | Request a password reset email | No |
| POST | `/api/auth/reset-password` | Set a new password with a reset token | No |
| GET | `/api/auth/me` | Current user | Yes |
| GET | `/api/tasks` | List current user's tasks | Yes |
| POST | `/api/tasks` | Create task | Yes |
| GET | `/api/tasks/:id` | Get one task | Yes |
| PUT | `/api/tasks/:id` | Update task | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |
| GET | `/api/health` | Health check | No |

## Tests

Run the backend and frontend automated tests from the project root:
```bash
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
```

With MongoDB and SMTP configured, also manually verify registration/login, task CRUD and ownership, and request a password reset. Confirm the email link opens the reset page, a valid link works only once and within 15 minutes, and invalid or expired links are rejected. Automated tests use mocked persistence and email delivery; they do not prove live MongoDB or SMTP connectivity.

## Code0 AI development experience
This repository is a starter implementation. The Code0 activity log below is a template: complete it while actually using the Code0 VS Code extension during development. Do not submit unverified or fabricated AI-use claims.

Record 3–5 real activities in this format:
1. **Task / prompt:** [paste the prompt used in Code0]  
   **Code0 suggestion:** [briefly describe the suggestion]  
   **Independent verification:** [tests, code review, API request, or manual check you performed]  
   **Outcome:** [what changed and whether it worked]

Suggested activities to perform and document:
- Ask Code0 to explain the backend folder architecture and request flow; verify by tracing a request from route to controller to model.
- Ask Code0 to review the task schema and validation; verify valid and invalid payloads through the UI or an API client.
- Ask Code0 to help build or refactor a React task form; verify create/edit flows in the browser.
- Ask Code0 to debug a frontend-to-backend API error; verify the fix using browser dev tools and the API.
- Ask Code0 to review error handling and security-sensitive code; independently inspect authentication and user ownership checks.

## Known limitations
- Password reset email requires a reachable SMTP provider and correctly configured environment variables.
- No email verification, refresh-token rotation or role-based administration.
- This is an internship assessment/demo project, not a production-hardened service.
- Screenshots folder is a placeholder; add genuine screenshots after running the app.

## Security notes
- Never commit `.env`.
- Use a unique, strong `JWT_SECRET`.
- Restrict MongoDB Atlas network access appropriately.
- Do not expose database credentials in frontend code.
