# Recruitment Management Platform

A full-stack recruitment management application designed to connect employers with job seekers and simplify the hiring process.

## Technology Stack

### Frontend
- React.js
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Current Features

- Candidate registration
- Employer registration
- Secure login
- Password hashing
- JWT authentication
- Protected API endpoints
- Role-based authorization
- User profile retrieval

## User Roles

- Candidate
- Employer
- Administrator

## Project Structure

```text
Recruitment-Management-Platform/
├── client/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── .env
├── docs/
├── screenshots/
├── .gitignore
└── README.md
```

## Local Development

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## Environment Variables

Configure a `.env` file inside the server directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Never commit environment secrets to GitHub.

## Authentication API

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register an account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Retrieve current user |

## Development Roadmap

- [x] Project foundation
- [x] MongoDB connection
- [x] User model
- [x] User registration
- [x] User login
- [x] JWT authentication
- [x] Protected routes
- [ ] Company management
- [ ] Job posting
- [ ] Job searching
- [ ] Job applications
- [ ] Application tracking
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Deployment

## Author

Developed as a full-stack portfolio project.
## Phase 4: Candidate Profiles & CV Management

Implemented candidate profile management and private resume handling.

### Features
- Candidate profile creation and updates
- Professional title, summary and location
- Education and work experience
- Skills management
- Portfolio, LinkedIn and GitHub links
- PDF resume upload with a 5 MB limit
- Private resume storage
- Resume download, replacement and deletion
- Candidate-only profile access
- JWT-protected profile endpoints

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/candidates/profile/me | Retrieve candidate profile |
| PUT | /api/candidates/profile/me | Create or update profile |
| POST | /api/candidates/profile/resume | Upload resume |
| GET | /api/candidates/profile/resume | Download resume |
| DELETE | /api/candidates/profile/resume | Delete resume |

Resume lifecycle operations require further verification.