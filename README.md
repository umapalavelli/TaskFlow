# TaskFlow – MERN Task Management Application

A full-stack task management application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). TaskFlow helps users organize, manage, track, and update their daily tasks through a simple and responsive interface.

## 1. Project Overview

TaskFlow is designed to make personal task management easier. Users can create an account, sign in securely, create tasks, update task details, track progress, and manage deadlines.

The application uses a React frontend, a Node.js and Express backend, and MongoDB for data storage.

## 2. Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes for authenticated users.
- Forgot-password and password-reset workflow.

### Task Management
- Create new tasks.
- View all tasks.
- Update task details.
- Delete tasks.
- Set task priorities: Low, Medium, and High.
- Track task status: Pending, In Progress, and Completed.
- Set task due dates.
- Search and filter tasks.

### Dashboard
- View task summary information.
- Track pending tasks.
- Track tasks in progress.
- Track completed tasks.

### Additional Features
- Responsive user interface.
- Backend request validation.
- Centralized error handling.
- MongoDB database integration.
- Organized frontend and backend structure.

## 3. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Axios | HTTP requests |
| Nodemailer | Email delivery for password-reset workflow |
| CSS | Styling |
| Vitest | Frontend testing |
| Node.js test tools | Backend testing |

## 4. Project Architecture

The application follows a client-server architecture.

```text
TaskFlow/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── tests/
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│
├── .gitignore
└── README.md
```

The backend handles authentication, task operations, validation, and database communication. The frontend provides the user interface and communicates with the backend through REST APIs.

## 5. Prerequisites

Install the following before running the project:

- Node.js 18 or later
- npm
- MongoDB Atlas account or local MongoDB installation
- Visual Studio Code

## 6. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/umapalavelli/TaskFlow.git
cd TaskFlow
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the `backend` folder by copying `.env.example`.

Configure the required values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

For the password-reset email functionality, configure the SMTP variables shown in `backend/.env.example`.

**Important:** Never upload your actual `.env` file, database credentials, email passwords, or JWT secrets to GitHub.

### Step 4: Start the Backend

From the `backend` directory, run:

```bash
npm run dev
```

The backend API should be available at:

```text
http://localhost:5000
```

### Step 5: Install Frontend Dependencies

Open another terminal and navigate to the project frontend:

```bash
cd frontend
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

## 7. API Endpoints

The backend provides REST APIs for authentication and task management.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/auth/forgot-password` | Request a password reset |
| POST | `/api/auth/reset-password` | Reset the password |
| GET | `/api/auth/me` | Get authenticated user details |

### Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Health API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend health |

## 8. Testing

The project includes backend and frontend tests.

Run backend tests:

```bash
npm --prefix backend test
```

Run frontend tests:

```bash
npm --prefix frontend test
```

Build the frontend:

```bash
npm --prefix frontend run build
```

The automated tests use mocked dependencies for certain services, including persistence and email delivery. Therefore, passing automated tests does not by itself confirm that a live MongoDB connection or SMTP email delivery is working.

## 9. Code0 AI Development Experience

Code0 was used as an AI-assisted development tool during the development of this project.

The purpose of using Code0 was to explore development approaches, understand implementation suggestions, identify potential issues, and improve development efficiency.

### Code0 Activity Log

Complete the following table using your actual Code0 interactions. Replace the example descriptions with the prompts you really used and the results you independently checked.

| No. | Development Activity | What I Verified Independently | Outcome |
|---|---|---|---|
| 1 | Record an actual Code0 interaction related to project structure or architecture. | Checked the generated suggestions against the existing project files. | Record the actual result. |
| 2 | Record an actual Code0 interaction related to backend APIs or validation. | Reviewed the API implementation and tested the relevant endpoint. | Record the actual result. |
| 3 | Record an actual Code0 interaction related to frontend components or forms. | Ran the application and checked the relevant user workflow. | Record the actual result. |
| 4 | Record an actual Code0 interaction related to debugging or error handling. | Reproduced the issue and checked whether the proposed fix worked. | Record the actual result. |
| 5 | Record an actual Code0 interaction related to testing or code review. | Ran the relevant tests and reviewed the resulting changes. | Record the actual result. |

**Note:** Only include activities that you actually performed using Code0. Do not claim that Code0 generated or fixed something unless you can verify that it happened.

### My Learning from Code0

- Learned how AI-assisted development can support software development.
- Understood the importance of reviewing AI-generated suggestions.
- Practiced independently testing application functionality.
- Improved my understanding of debugging and code organization.

## 10. Screenshots

Add genuine screenshots of your running application inside the `screenshots/` directory.

Suggested screenshots:

1. Registration page.
2. Login page.
3. Task dashboard.
4. Create or edit task page.
5. Task list with status and priority.

Example structure:

```text
screenshots/
├── register.png
├── login.png
├── dashboard.png
├── create-task.png
└── task-list.png
```

Once you add the screenshots, display them here:

```markdown
### Login Page
![Login Page](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Task Management
![Task Management](screenshots/task-list.png)
```

## 11. Known Limitations

- Email verification is not currently included.
- Refresh-token rotation is not implemented.
- Role-based administration is not included.
- Password-reset email delivery requires valid SMTP configuration.
- Automated tests use mocks for some external services and do not replace live integration testing.

This project is developed as a practical software development assessment and is not presented as a production-hardened application.

## 12. Security Considerations

- Passwords are hashed before storage.
- JWT authentication is used for protected operations.
- Environment variables are used for sensitive configuration.
- The actual `.env` file should not be committed to GitHub.
- MongoDB credentials should be kept private.
- Production deployments should use HTTPS and appropriate database access restrictions.

## 13. Future Improvements

- Add email verification.
- Implement refresh-token rotation.
- Add role-based access control.
- Add task reminders and notifications.
- Add task collaboration and sharing.
- Improve automated integration and end-to-end testing.

## 14. GitHub Repository

Source code:

https://github.com/umapalavelli/TaskFlow

## 15. Author

Developed as a full-stack MERN application for a Software Developer Intern technical assessment.

**Project Name:** TaskFlow  
**Technology:** MERN Stack  
**Repository:** https://github.com/umapalavelli/TaskFlow

---

Thank you for reviewing TaskFlow!