# HireConnect — Recruitment Management Platform

HireConnect is a full-stack recruitment management platform designed to connect candidates and employers through a unified digital recruitment experience.

The platform provides candidate profiles, employer company profiles, job vacancy management, and secure role-based access.

## Project Overview

HireConnect aims to simplify recruitment by providing dedicated workspaces for candidates and employers.

### Current Features

#### Authentication and Authorization
- Candidate and employer registration.
- Secure login and logout.
- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.
- Admin accounts restricted to controlled account creation.

#### Candidate Module
- Candidate dashboard.
- Candidate professional profile.
- Education and experience information.
- Skills and professional links.
- Resume upload, download, and deletion.
- Profile completion tracking.

#### Employer Module
- Employer dashboard.
- Company profile creation and management.
- Company information and verification status.
- Job vacancy creation.
- Job vacancy editing.
- Draft, published, and closed job statuses.
- Job publishing and closing.
- Job deletion.
- Employer-specific job management.

## Technology Stack

### Frontend
- React
- Vite
- React Router
- Tailwind CSS
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Multer

### Development Tools
- Git and GitHub
- Visual Studio Code
- ESLint
- Vercel and Render (deployment targets)

## Project Structure

```text
Recruitment-Management-Platform/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── private_uploads/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Natia-12/Recruitment-Management-Platform.git
```

Navigate into the project:

```bash
cd Recruitment-Management-Platform
```

### 2. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB connection string and JWT secret with your actual configuration.

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 3. Configure the Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## API Overview

The backend exposes RESTful API endpoints.

### Authentication

Base path: `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a candidate or employer |
| POST | `/login` | Authenticate a user |
| GET | `/me` | Retrieve authenticated user |

### Candidate Profile

Base path: `/api/candidates/profile`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/me` | Retrieve candidate profile |
| PUT | `/me` | Create or update candidate profile |
| POST | `/resume` | Upload candidate resume |
| GET | `/resume` | Download candidate resume |
| DELETE | `/resume` | Delete candidate resume |

### Employer Profile

Base path: `/api/employers/profile`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/me` | Retrieve employer profile |
| PUT | `/me` | Create or update employer profile |

### Employer Job Management

Base path: `/api/employers/jobs`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Create a job vacancy |
| GET | `/` | Retrieve employer's jobs |
| GET | `/:id` | Retrieve a specific job |
| PUT | `/:id` | Update a job |
| PATCH | `/:id/publish` | Publish a job |
| PATCH | `/:id/close` | Close a job |
| DELETE | `/:id` | Delete a job |

Protected endpoints require JWT authentication and the appropriate user role.

## Security

HireConnect implements several security measures:

- Password hashing using bcryptjs.
- JWT authentication.
- Protected API endpoints.
- Role-based authorization.
- Employer ownership checks for job management.
- Restricted employer verification status updates.
- Resume file validation and ownership checks.
- Environment variables for sensitive configuration.

## Development Status

The project is being developed in phases.

| Phase | Module | Status |
|---|---|---|
| Phase 1 | Project setup and architecture | Completed |
| Phase 2 | Database and backend foundation | Completed |
| Phase 3 | Authentication and authorization | Completed |
| Phase 4 | Candidate module | Completed |
| Phase 5 | Employer module and job management | Completed |
| Phase 6 | Job applications and recruitment workflow | Completed - implementation and local checks |
| Phase 7 | Notifications and communication | Planned |
| Phase 8 | Administration and platform management | Planned |
| Phase 9 | Testing, optimization, and deployment | Planned |

## Future Improvements

Planned enhancements include:

- Public job discovery and search.
- Job application submission.
- Candidate application tracking.
- Employer applicant management.
- Recruitment workflow management.
- Notifications and communication.
- Administrative management.
- Analytics and reporting.
- Production deployment.

## Repository

GitHub: https://github.com/Natia-12/Recruitment-Management-Platform

---

**HireConnect — Connecting Talent with Opportunity.**
## Phase 6 - Job Applications and Recruitment Workflow

Implemented features:

- Public job discovery and job detail pages.
- Job search and filtering.
- Candidate job application submission.
- Duplicate application prevention.
- Candidate application history and withdrawal.
- Application status tracking and timeline.
- Employer applicant management.
- Employer application status updates.
- Internal employer notes.
- Applicant CV downloads.
- Independent CV snapshots for newly submitted applications.
- Candidate and employer dashboard application statistics.
- Role-protected candidate and employer application routes.

### Application API

Base path: `/api/applications`

| Method | Endpoint | Access |
|---|---|---|
| GET | `/jobs` | Public |
| GET | `/jobs/:jobId` | Public |
| POST | `/jobs/:jobId/apply` | Candidate |
| GET | `/candidate` | Candidate |
| PATCH | `/candidate/:applicationId/withdraw` | Candidate |
| GET | `/employer/jobs/:jobId` | Employer |
| PATCH | `/employer/:applicationId/status` | Employer |
| GET | `/employer/:applicationId/resume` | Employer |

Application statuses: submitted, under_review, shortlisted, interview, accepted, rejected, withdrawn.

New applications receive independent CV copies so later changes to a candidate's profile resume do not affect those application documents.

Production deployment still requires persistent private file storage.

## Phase 7 — Notification System

HireConnect includes a notification system that keeps candidates and employers informed about recruitment activity.

### Features

- Employer notifications when candidates apply for published jobs.
- Candidate notifications when employers update application statuses.
- Notification bell integrated into candidate and employer dashboards.
- Unread notification counter.
- Notification dropdown with recent activity.
- Dedicated notification center.
- Mark individual notifications as read.
- Mark all notifications as read.
- Automatic notification refresh every 30 seconds.
- Protected notification API with recipient-based access control.

### Notification API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Retrieve personal notifications |
| GET | `/api/notifications/unread-count` | Retrieve unread count |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |
| PATCH | `/api/notifications/:notificationId/read` | Mark one notification as read |

### Security

- Notification endpoints require authentication.
- Users can only access their own notifications.
- Notification read operations are restricted to the notification recipient.
- Notification failures do not interrupt application submission or status updates.



## Phase 9 — Production Readiness

### Production Configuration
- Added environment variable examples for the frontend and backend.
- Added server-specific Git exclusions to protect secrets and private uploads.
- Added Vercel rewrite configuration for React Router.
- Added a Render deployment blueprint.

### Persistent Resume Storage
- Integrated Cloudinary for persistent resume storage.
- Resume files are stored as authenticated raw assets.
- Supported formats: PDF and DOCX.
- Maximum resume file size: 5 MB.
- Resume downloads are authorized through the backend.
- Application resume snapshots are stored independently.
- Legacy migration command: npm run migrate:resumes.

### Environment Setup

Backend (server/.env):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Frontend (client/.env):

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit real environment files or expose production credentials.

### Deployment Targets
- Frontend: Vercel.
- Backend: Render.
- Database: MongoDB Atlas.
- Persistent resume storage: Cloudinary.

Production environment variables must be configured in the respective hosting dashboards before deployment.
