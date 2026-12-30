import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthProvider from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import CandidateDashboard from "./pages/CandidateDashboard";
import CandidateProfile from "./pages/CandidateProfile";
import CandidateResume from "./pages/CandidateResume.jsx";
import CandidateApplications from "./pages/CandidateApplications";

import EmployerDashboard from "./pages/EmployerDashboard";
import EmployerJobs from "./pages/EmployerJobs";
import EmployerProfile from "./pages/EmployerProfile";
import EmployerApplicants from "./pages/EmployerApplicants";

import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Notifications from "./pages/Notifications";
import AdminDashboard from "./pages/AdminDashboard";

function Placeholder({ title }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">{title}</h1>
        <p className="mt-3 text-sm text-slate-500">
          This section is under development.
        </p>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Placeholder title="Access Denied" />} />

          {/* PUBLIC JOB DISCOVERY */}
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />

          {/* CANDIDATE ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={["candidate"]} />}>
            <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
            <Route path="/candidate/profile" element={<CandidateProfile />} />
            <Route path="/candidate/resume" element={<CandidateResume />} />
            <Route path="/candidate/applications" element={<CandidateApplications />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* EMPLOYER ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={["employer"]} />}>
            <Route path="/employer/dashboard" element={<EmployerDashboard />} />
            <Route path="/employer/jobs" element={<EmployerJobs />} />
            <Route path="/employer/profile" element={<EmployerProfile />} />
            <Route path="/employer/jobs/:jobId/applicants" element={<EmployerApplicants />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          {/* ADMIN ROUTES */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Route>

          {/* FALLBACK */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
