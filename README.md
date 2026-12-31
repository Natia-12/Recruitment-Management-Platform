# HireConnect — Recruitment Management Platform

HireConnect is a full-stack recruitment management platform that connects candidates and employers through a centralized digital recruitment experience.

The platform provides candidate profiles, employer management, job discovery, applications, recruitment tracking, notifications, and administrative controls.

## Live Application

- Frontend: https://hireconnect-natia-recruitment-app.vercel.app
- Backend API: https://hireconnect-api-8mc1.onrender.com
- GitHub Repository: https://github.com/Natia-12/Recruitment-Management-Platform

## Features

### 1. Authentication and Authorization
- Candidate and employer registration.
- Secure login and authentication.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.
- Controlled administrator account creation.

### 2. Candidate Management
- Candidate dashboard.
- Professional profile management.
- Education and experience information.
- Skills and professional links.
- Resume upload, download, and deletion.
- PDF and DOCX resume support.
- Application history and tracking.
- Application withdrawal.
- Recruitment notifications.

### 3. Employer Management
- Employer dashboard.
- Company profile management.
- Employer verification.
- Job vacancy creation and editing.
- Job publishing and closing.
- Applicant management.
- Applicant resume downloads.
- Application status management.
- Recruitment notifications.

### 4. Job Application Workflow
- Public job discovery.
- Job search and filtering.
- Job details.
- Candidate applications.
- Duplicate application prevention.
- Application status tracking.
- Employer applicant review.
- Independent resume snapshots for applications.

Application statuses:
- Submitted
- Under Review
- Shortlisted
- Interview
- Accepted
- Rejected
- Withdrawn

### 5. Notification System
- Employer notifications for new applications.
- Candidate notifications for application status changes.
- Unread notification counter.
- Notification center.
- Individual and bulk notification read management.
- Automatic notification refresh.

### 6. Administration
- Administrative dashboard.
- Platform statistics.
- User management.
- Employer verification.
- Job vacancy moderation.
- Application oversight.
- Platform activity logs.

### 7. Persistent Resume Storage
- Cloudinary integration.
- Authenticated private resume storage.
- PDF and DOCX support.
- Maximum upload size of 5 MB.
- Authorized resume downloads.
- Independent application resume snapshots.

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
- JWT
- bcryptjs
- Multer

### Cloud Services
- MongoDB Atlas — Database
- Cloudinary — Resume storage
- Vercel — Frontend hosting
- Render — Backend hosting

### Development Tools
- Git
- GitHub
- Visual Studio Code
- ESLint
- npm

## Project Structure

```text
Recruitment-Management-Platform/
|
|-- client/
|   |-- public/
|   |-- src/
|       |-- components/
|       |-- context/
|       |-- pages/
|       |-- services/
|       |-- App.jsx
|       |-- main.jsx
|   |-- package.json
|
|-- server/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- scripts/
|   |-- services/
|   |-- server.js
|   |-- package.json
|
|-- render.yaml
|-- README.md
```

## Installation and Local Development

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Natia-12/Recruitment-Management-Platform.git

cd Recruitment-Management-Platform
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Never commit real credentials.

Start the backend:

```bash
npm run dev
```

Backend address:

```text
http://localhost:5000
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend address:

```text
http://localhost:5173
```

## Deployment Configuration

### Frontend — Vercel

Configure:

```env
VITE_API_URL=https://hireconnect-api-8mc1.onrender.com/api
```

Use the Config/public variable type because Vite exposes variables with the `VITE_` prefix to the browser.

### Backend — Render

Configure the following environment variables:

```env
NODE_ENV=production
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=https://hireconnect-natia-recruitment-app.vercel.app

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Use the actual production credentials in the hosting dashboard, not in this README.

## Security

HireConnect implements:

- Password hashing using bcryptjs.
- JWT authentication.
- Role-based authorization.
- Protected API endpoints.
- Employer ownership verification.
- Controlled employer verification.
- Administrator-only management operations.
- Resume file validation.
- Private resume storage.
- Environment-based configuration.
- Protected notification access.

Administrator accounts must be created through a controlled process. Public registration is restricted to candidates and employers.

## API Overview

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Candidate Profile | `/api/candidates/profile` |
| Employer Profile | `/api/employers/profile` |
| Employer Jobs | `/api/employers/jobs` |
| Applications | `/api/applications` |
| Notifications | `/api/notifications` |
| Administration | `/api/admin` |

Protected endpoints require authentication and the appropriate user role.

## Development Progress

| Phase | Module | Status |
|---|---|---|
| 1 | Project Setup and Architecture | Completed |
| 2 | Database and Backend Foundation | Completed |
| 3 | Authentication and Authorization | Completed |
| 4 | Candidate Module | Completed |
| 5 | Employer Module and Job Management | Completed |
| 6 | Job Applications and Recruitment Workflow | Completed |
| 7 | Notification System | Completed |
| 8 | Admin Dashboard and Platform Management | Completed |
| 9 | Production Readiness and Deployment | Completed |

## Future Improvements

Potential future enhancements include:

- Advanced recruitment analytics.
- Email notifications.
- Interview scheduling.
- Advanced candidate recommendations.
- Automated recruitment reporting.
- Expanded employer verification capabilities.

## Project Repository

GitHub:
https://github.com/Natia-12/Recruitment-Management-Platform

Live Application:
https://hireconnect-natia-recruitment-app.vercel.app

Backend:
https://hireconnect-api-8mc1.onrender.com

---

**HireConnect — Connecting Talent with Opportunity.**
