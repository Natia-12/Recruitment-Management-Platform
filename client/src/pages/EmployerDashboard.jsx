import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  Users,
  CirclePlus,
  Clock3,
  FileText,
  MapPin,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/useAuth";
import NotificationBell from "../components/NotificationBell";

const getJobs = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.data?.jobs)) return data.data.jobs;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getProfile = (data) =>
  data?.profile || data?.employer || data?.data?.profile || data?.data || null;

const StatCard = ({ title, value, description, icon: Icon, color }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={23} />
      </div>
    </div>

    <p className="mt-4 text-xs text-slate-500">{description}</p>
  </div>
);

function EmployerDashboard() {
  const { user, logout } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

const loadDashboard = useCallback(async (showLoading = true) => {
  // Only show loading immediately for manual refreshes.
  // Initial loading is already true in useState.
  if (showLoading) {
    setLoading(true);
    setError("");
  }

  try {
    const [jobsResult, profileResult] = await Promise.allSettled([
      api.get("/employers/jobs"),
      api.get("/employers/profile/me"),
    ]);

    if (jobsResult.status === "fulfilled") {
      const loadedJobs = getJobs(jobsResult.value.data);
      setJobs(loadedJobs);

      const applicantResults = await Promise.allSettled(
        loadedJobs.map((job) =>
          api.get(`/applications/employer/jobs/${job._id}`)
        )
      );

      const allApplications = applicantResults
        .filter((result) => result.status === "fulfilled")
        .flatMap((result) => result.value.data.applications || []);

      setApplications(allApplications);
    } else {
      throw jobsResult.reason;
    }

    if (profileResult.status === "fulfilled") {
      setProfile(getProfile(profileResult.value.data));
    }
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to load your employer dashboard. Please try again."
    );
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  const timer = window.setTimeout(() => {
    loadDashboard(false);
  }, 0);

  return () => window.clearTimeout(timer);
}, [loadDashboard]);
  const totalApplicants = applications.length;

  const awaitingReview = applications.filter(
    (application) => application.status === "submitted"
  ).length;

  const shortlistedApplicants = applications.filter(
    (application) => application.status === "shortlisted"
  ).length;

  const recentApplicants = [...applications]
    .sort(
      (a, b) =>
        new Date(b.appliedAt || b.createdAt || 0) -
        new Date(a.appliedAt || a.createdAt || 0)
    )
    .slice(0, 5);

  const publishedJobs = jobs.filter((job) => job.status === "published");
  const draftJobs = jobs.filter((job) => job.status === "draft");
  const closedJobs = jobs.filter((job) => job.status === "closed");

  const recentJobs = [...jobs]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const companyName = profile?.companyName || "Your Company";
  const firstName = user?.fullName?.split(" ")[0] || "Employer";

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const statusStyles = {
    published: "bg-emerald-50 text-emerald-700",
    draft: "bg-amber-50 text-amber-700",
    closed: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 border-r border-slate-100 bg-white lg:flex lg:flex-col">
          <div className="border-b border-slate-100 px-6 py-7">
            <Link to="/" className="text-2xl font-extrabold tracking-tight text-blue-700">
              HireConnect<span className="text-orange-500">.</span>
            </Link>
            <p className="mt-1 text-xs text-slate-400">Employer workspace</p>
          </div>

          <div className="flex-1 space-y-2 px-4 py-6">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </p>

            <Link
              to="/employer/dashboard"
              className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 font-semibold text-blue-700"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

            <Link
              to="/employer/jobs"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <BriefcaseBusiness size={19} />
              Job vacancies
            </Link>

            <Link
              to="/employer/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Building2 size={19} />
              Company profile
            </Link>
          </div>

          <div className="border-t border-slate-100 p-4">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={19} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1">
          {/* TOP NAVIGATION */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-7 lg:px-10">
            <div>
              <Link to="/" className="text-xl font-extrabold text-blue-700 lg:hidden">
                HireConnect<span className="text-orange-500">.</span>
              </Link>
              <p className="hidden text-sm text-slate-500 lg:block">
                Employer workspace / Dashboard
              </p>
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell />
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-slate-800">{user?.fullName}</p>
                <p className="text-xs text-slate-400">Employer account</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {user?.fullName?.charAt(0)?.toUpperCase() || "E"}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-7 lg:px-10 lg:py-9">
            {/* WELCOME */}
            <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-sm font-medium text-blue-100">
                  Your recruitment workspace
                </p>

                <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Welcome back, {firstName}!
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Manage your company profile, create job vacancies, and keep
                  your recruitment activities organized.
                </p>

                <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
                  <Building2 size={17} />
                  {companyName}
                </p>
              </div>

              <Link
                to="/employer/jobs"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
              >
                <CirclePlus size={18} />
                Manage vacancies
              </Link>
            </section>

            {/* ERROR */}
            {error && (
              <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle size={19} />
                  {error}
                </div>

                <button
                  onClick={loadDashboard}
                  className="font-bold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* PROFILE NOTICE */}
            {!loading && !profile && (
              <div className="flex flex-col gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  <Building2 className="mt-1 shrink-0 text-orange-600" />
                  <div>
                    <p className="font-bold text-slate-800">
                      Complete your company profile
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Add your company information to prepare your employer workspace.
                    </p>
                  </div>
                </div>

                <Link
                  to="/employer/profile"
                  className="rounded-lg bg-orange-500 px-4 py-2 text-center text-sm font-bold text-white hover:bg-orange-600"
                >
                  Complete profile
                </Link>
              </div>
            )}

            {/* STATISTICS */}
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Recruitment overview
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    A summary of your job vacancies.
                  </p>
                </div>

                <button
                  onClick={loadDashboard}
                  disabled={loading}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total vacancies"
                  value={loading ? "â€”" : jobs.length}
                  description="All your job vacancy records"
                  icon={BriefcaseBusiness}
                  color="bg-blue-50 text-blue-700"
                />

                <StatCard
                  title="Published"
                  value={loading ? "â€”" : publishedJobs.length}
                  description="Currently published vacancies"
                  icon={CheckCircle2}
                  color="bg-emerald-50 text-emerald-700"
                />

                <StatCard
                  title="Drafts"
                  value={loading ? "â€”" : draftJobs.length}
                  description="Vacancies awaiting publication"
                  icon={FileText}
                  color="bg-amber-50 text-amber-700"
                />

                <StatCard
                  title="Closed"
                  value={loading ? "â€”" : closedJobs.length}
                  description="Vacancies you have closed"
                  icon={Clock3}
                  color="bg-slate-100 text-slate-700"
                />
              </div>
            </section>

            {/* APPLICANT OVERVIEW */}
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Applicant overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor applications received across your vacancies.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                  title="Total applicants"
                  value={loading ? "â€”" : totalApplicants}
                  description="Applications received across all vacancies"
                  icon={FileText}
                  color="bg-blue-50 text-blue-700"
                />

                <StatCard
                  title="Awaiting review"
                  value={loading ? "â€”" : awaitingReview}
                  description="New applications requiring attention"
                  icon={Clock3}
                  color="bg-amber-50 text-amber-700"
                />

                <StatCard
                  title="Shortlisted"
                  value={loading ? "â€”" : shortlistedApplicants}
                  description="Candidates shortlisted for opportunities"
                  icon={CheckCircle2}
                  color="bg-emerald-50 text-emerald-700"
                />
              </div>
            </section>

            {/* RECENT APPLICANT ACTIVITY */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h2 className="font-extrabold text-slate-900">
                    Recent applicant activity
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Latest candidates applying to your vacancies.
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Loading applicant activity...
                </div>
              ) : recentApplicants.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Users size={25} />
                  </div>
                  <h3 className="mt-4 font-bold text-slate-900">
                    No applicants yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Applications received for your vacancies will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentApplicants.map((application) => (
                    <div
                      key={application._id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-800">
                          {application.candidate?.fullName || "Candidate"}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Applied for {application.job?.title || "your vacancy"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {application.appliedAt
                            ? formatDate(application.appliedAt)
                            : "Recently"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold capitalize text-blue-700">
                          {(application.status || "submitted").replaceAll("_", " ")}
                        </span>

                        <Link
                          to={`/employer/jobs/${application.job?._id}/applicants`}
                          className="text-xs font-bold text-blue-700 hover:text-blue-900"
                        >
                          Review applicants â†’
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* RECENT JOBS */}
            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <div>
                  <h2 className="font-extrabold text-slate-900">
                    Recent job vacancies
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Your latest recruitment postings.
                  </p>
                </div>

                <Link
                  to="/employer/jobs"
                  className="text-sm font-bold text-blue-700 hover:text-blue-900"
                >
                  Manage all vacancies â†’
                </Link>
              </div>

              {loading ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Loading your vacancies...
                </div>
              ) : recentJobs.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <BriefcaseBusiness size={26} />
                  </div>

                  <h3 className="mt-4 font-bold text-slate-900">
                    No job vacancies yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                    Your job vacancies will appear here after you create them.
                  </p>

                  <Link
                    to="/employer/jobs"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
                  >
                    <CirclePlus size={17} />
                    Create your first vacancy
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recentJobs.map((job) => (
                    <div
                      key={job._id}
                      className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                    >
                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-800">
                          {job.title}
                        </h3>

                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {job.location || "Location not specified"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock3 size={14} />
                            Created {formatDate(job.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                            statusStyles[job.status] || "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {job.status || "Unknown"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* QUICK ACCESS */}
            <section>
              <h2 className="mb-4 text-lg font-extrabold text-slate-900">
                Manage your workspace
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <Link
                  to="/employer/jobs"
                  className="group flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Job vacancies
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Create, publish, edit, and manage your job postings.
                    </p>
                    <span className="mt-3 inline-block text-sm font-bold text-blue-700">
                      Open job management â†’
                    </span>
                  </div>
                </Link>

                <Link
                  to="/employer/profile"
                  className="group flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                    <Building2 size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      Company profile
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Update your company details and business information.
                    </p>
                    <span className="mt-3 inline-block text-sm font-bold text-orange-600">
                      Manage company profile â†’
                    </span>
                  </div>
                </Link>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
              <p>Â© {new Date().getFullYear()} HireConnect. All rights reserved.</p>
              <p className="flex items-center gap-1">
                <TrendingUp size={14} />
                Employer recruitment workspace
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default EmployerDashboard;
