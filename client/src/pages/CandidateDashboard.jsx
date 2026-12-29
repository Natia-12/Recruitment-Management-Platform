import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  FileText,
  GraduationCap,
  BriefcaseBusiness,
  LogOut,
  Bell,
  Search,
  MapPin,
  ArrowUpRight,
  Upload,
  CheckCircle2,
  Clock,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  Plus,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/useAuth";

const CandidateDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/candidates/profile/me");
        setProfile(response.data.profile);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your candidate profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/applications/candidate");
        setApplications(response.data.applications || []);
      } catch (err) {
        console.error("Unable to load candidate applications:", err);
      }
    };

    fetchApplications();
  }, []);

  const applicationStats = {
    total: applications.length,
    underReview: applications.filter((item) =>
      ["under_review", "interview"].includes(item.status)
    ).length,
    shortlisted: applications.filter(
      (item) => item.status === "shortlisted"
    ).length,
    accepted: applications.filter(
      (item) => item.status === "accepted"
    ).length,
  };

  const recentApplications = [...applications]
    .sort(
      (a, b) =>
        new Date(b.appliedAt || b.createdAt || 0) -
        new Date(a.appliedAt || a.createdAt || 0)
    )
    .slice(0, 5);

  const completionItems = [
    Boolean(user?.fullName),
    Boolean(user?.email),
    Boolean(profile?.professionalTitle),
    Boolean(profile?.summary),
    Boolean(profile?.location),
    Boolean(profile?.education?.length),
    Boolean(profile?.experience?.length),
    Boolean(profile?.skills?.length),
    Boolean(profile?.resume?.storedName),
  ];

  const completedItems = completionItems.filter(Boolean).length;

  const completionPercentage = Math.round(
    (completedItems / completionItems.length) * 100,
  );

  const firstName = user?.fullName?.split(" ")[0] || "Candidate";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigationItems = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      path: "/candidate/dashboard",
      active: true,
    },
    {
      label: "My Profile",
      icon: UserRound,
      path: "/candidate/profile",
    },
    {
      label: "My Resume",
      icon: FileText,
      path: "/candidate/resume",
    },
    {
      label: "Education",
      icon: GraduationCap,
      path: "/candidate/profile",
    },
    {
      label: "Experience",
      icon: BriefcaseBusiness,
      path: "/candidate/profile",
    },
    {
      label: "Find Jobs",
      icon: Search,
      path: "/jobs",
    },
    {
      label: "My Applications",
      icon: FileText,
      path: "/candidate/applications",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Preparing your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
      {/* Mobile overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-7">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Hire<span className="text-blue-600">Connect</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
                Career Platform
              </p>
            </div>
          </Link>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 py-7">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  to={item.path}
                  onClick={() => setMobileMenu(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    item.active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}

                  {item.active && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white">
            <Sparkles size={22} />

            <h3 className="mt-4 text-sm font-bold">
              Build your career profile
            </h3>

            <p className="mt-2 text-xs leading-5 text-blue-100">
              A complete profile helps employers understand your experience and
              professional strengths.
            </p>

            <Link
              to="/candidate/profile"
              className="mt-4 flex items-center justify-between rounded-lg bg-white px-3 py-2.5 text-xs font-bold text-blue-700"
            >
              Complete profile
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <button
            onClick={handleLogout}
            className="mt-5 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-h-screen lg:ml-72">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl md:px-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Candidate Workspace
              </p>
              <h2 className="text-lg font-bold text-slate-900">Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 md:flex">
              <Search size={17} className="text-slate-400" />
              <span className="text-xs text-slate-400">
                Search opportunities...
              </span>
            </div>

            <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-50">
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-100 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-bold text-slate-800">
                  {user?.fullName}
                </p>
                <p className="text-xs text-slate-400">Candidate</p>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 font-bold text-blue-700">
                {firstName.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard body */}
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-10 md:py-10">
          {/* Welcome */}
          <section className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                Welcome back!
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                Hello, {firstName} 👋
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
                Manage your professional profile, showcase your experience and
                prepare for your next career opportunity.
              </p>
            </div>

            <Link
              to="/candidate/profile"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Edit profile
              <ArrowUpRight size={17} />
            </Link>
          </section>

          {/* Error message */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Profile completion */}
          <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="grid gap-8 p-6 md:grid-cols-[1fr_220px] md:p-8">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                    <Sparkles size={20} />
                  </div>

                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Profile strength
                  </span>
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-slate-900">
                  {completionPercentage === 100
                    ? "Your profile is complete!"
                    : "Make your profile stand out"}
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Complete your professional information to help employers
                  understand your qualifications and experience.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={14} />
                    {completedItems} of {completionItems.length} sections
                    complete
                  </span>

                  {completionPercentage < 100 && (
                    <span className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                      <Clock size={14} />
                      Profile needs attention
                    </span>
                  )}
                </div>

                <Link
                  to="/candidate/profile"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
                >
                  Improve your profile
                  <ChevronRight size={17} />
                </Link>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl bg-blue-50/70 p-6">
                <div
                  className="relative flex h-36 w-36 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#2563eb ${completionPercentage}%, #dbeafe ${completionPercentage}% 100%)`,
                  }}
                >
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-3xl font-extrabold text-slate-900">
                      {completionPercentage}%
                    </span>

                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Complete
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-xs font-semibold text-slate-500">
                  Your profile progress
                </p>
              </div>
            </div>
          </section>

          {/* Application statistics */}
          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Application overview
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Track your progress across job applications.
                </p>
              </div>

              <Link
                to="/candidate/applications"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
              >
                View all applications
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Total applications",
                  value: applicationStats.total,
                  description: "Jobs you have applied for",
                  icon: FileText,
                  color: "bg-blue-50 text-blue-600",
                },
                {
                  label: "Under review",
                  value: applicationStats.underReview,
                  description: "Applications being reviewed",
                  icon: Clock,
                  color: "bg-amber-50 text-amber-600",
                },
                {
                  label: "Shortlisted",
                  value: applicationStats.shortlisted,
                  description: "Applications progressing",
                  icon: Sparkles,
                  color: "bg-purple-50 text-purple-600",
                },
                {
                  label: "Accepted",
                  value: applicationStats.accepted,
                  description: "Successful applications",
                  icon: CheckCircle2,
                  color: "bg-emerald-50 text-emerald-600",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                    </div>

                    <p className="mt-5 text-xs font-semibold text-slate-400">
                      {stat.label}
                    </p>
                    <h3 className="mt-1 text-2xl font-extrabold text-slate-900">
                      {stat.value}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {stat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Application activity */}
          <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-extrabold text-slate-900">
                  Application activity
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your latest job applications and their progress.
                </p>
              </div>

              <Link
                to="/jobs"
                className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800"
              >
                Find more jobs
                <ArrowUpRight size={16} />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <BriefcaseBusiness size={25} />
                </div>
                <h3 className="mt-4 font-bold text-slate-800">
                  No applications yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Explore available vacancies and apply for your next opportunity.
                </p>
                <Link
                  to="/jobs"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  Browse jobs
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentApplications.map((application) => (
                  <div
                    key={application._id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-800">
                        {application.job?.title || "Job vacancy"}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {application.job?.employer?.companyName ||
                          application.employer?.companyName ||
                          "Employer"}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Applied {application.appliedAt
                          ? new Date(application.appliedAt).toLocaleDateString()
                          : "Recently"}
                      </p>
                    </div>

                    <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                      {
                        submitted: "bg-blue-50 text-blue-700",
                        under_review: "bg-amber-50 text-amber-700",
                        shortlisted: "bg-purple-50 text-purple-700",
                        interview: "bg-indigo-50 text-indigo-700",
                        accepted: "bg-emerald-50 text-emerald-700",
                        rejected: "bg-red-50 text-red-700",
                        withdrawn: "bg-slate-100 text-slate-600",
                      }[application.status] || "bg-slate-100 text-slate-600"
                    }`}>
                      {(application.status || "submitted").replaceAll("_", " ")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Stats */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={GraduationCap}
              label="Education"
              value={profile?.education?.length || 0}
              description="Education records"
              color="blue"
            />

            <StatCard
              icon={BriefcaseBusiness}
              label="Experience"
              value={profile?.experience?.length || 0}
              description="Work experiences"
              color="purple"
            />

            <StatCard
              icon={Sparkles}
              label="Skills"
              value={profile?.skills?.length || 0}
              description="Professional skills"
              color="orange"
            />

            <StatCard
              icon={FileText}
              label="Resume"
              value={profile?.resume?.storedName ? "Ready" : "Missing"}
              description={
                profile?.resume?.storedName
                  ? "Resume uploaded"
                  : "Upload your CV"
              }
              color="green"
            />
          </section>

          {/* Profile and resume sections */}
          <section className="grid gap-6 xl:grid-cols-3">
            {/* Personal information */}
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Professional profile
                  </h2>

                  <p className="mt-1 text-xs text-slate-400">
                    Your professional identity
                  </p>
                </div>

                <Link
                  to="/candidate/profile"
                  className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                >
                  <ArrowUpRight size={19} />
                </Link>
              </div>

              <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-3xl font-extrabold text-blue-700">
                  {firstName.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {user?.fullName}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-blue-600">
                    {profile?.professionalTitle ||
                      "Add your professional title"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                    <span>{user?.email}</span>

                    {profile?.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {profile.location}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-slate-100 pt-6">
                <h4 className="text-sm font-bold text-slate-800">
                  Professional summary
                </h4>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {profile?.summary ||
                    "Tell employers about your professional background, experience and career goals. Add a summary to make your profile more attractive."}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-800">
                    Skills & expertise
                  </h4>

                  <Link
                    to="/candidate/profile"
                    className="text-xs font-bold text-blue-600"
                  >
                    Manage skills
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {profile?.skills?.length ? (
                    profile.skills.slice(0, 10).map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">
                      No skills added yet.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Resume card */}
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <FileText size={22} />
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    My Resume
                  </h2>

                  <p className="text-xs text-slate-400">
                    Your professional document
                  </p>
                </div>
              </div>

              {profile?.resume?.storedName ? (
                <div className="mt-7 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                  <CheckCircle2 size={22} className="text-emerald-600" />

                  <p className="mt-3 break-all text-sm font-bold text-slate-800">
                    {profile.resume.originalName}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {(profile.resume.size / (1024 * 1024)).toFixed(2)} MB
                  </p>

                  <p className="mt-2 text-xs text-emerald-700">
                    Resume successfully uploaded.
                  </p>
                </div>
              ) : (
                <div className="mt-7 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center">
                  <Upload size={28} className="mx-auto text-slate-400" />

                  <p className="mt-3 text-sm font-bold text-slate-700">
                    No resume uploaded
                  </p>

                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Upload your PDF resume to complete your professional
                    profile.
                  </p>
                </div>
              )}

              <Link
                to="/candidate/resume"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                {profile?.resume?.storedName
                  ? "Manage resume"
                  : "Upload resume"}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>

          {/* Education and experience */}
          <section className="grid gap-6 md:grid-cols-2">
            <OverviewCard
              title="Education"
              subtitle="Your academic background"
              icon={GraduationCap}
              items={profile?.education}
              getTitle={(item) => item.qualification}
              getSubtitle={(item) => item.institution}
              emptyMessage="Add your educational qualifications."
              link="/candidate/profile"
            />

            <OverviewCard
              title="Work experience"
              subtitle="Your professional history"
              icon={BriefcaseBusiness}
              items={profile?.experience}
              getTitle={(item) => item.position}
              getSubtitle={(item) => item.company}
              emptyMessage="Add your previous work experience."
              link="/candidate/profile"
            />
          </section>

          {/* Bottom CTA */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 md:flex-row md:items-center md:p-8">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Your next career opportunity starts here.
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Keep your professional information updated and ready for
                employers.
              </p>
            </div>

            <Link
              to="/candidate/profile"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Update profile
              <Plus size={17} />
            </Link>
          </section>

          <footer className="pb-5 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} HireConnect. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
};

// Statistics card
const StatCard = ({ icon: Icon, label, value, description, color }) => {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
    green: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${colorStyles[color]}`}>
          <Icon size={21} />
        </div>

        <ArrowUpRight size={17} className="text-slate-300" />
      </div>

      <p className="mt-5 text-xs font-semibold text-slate-400">{label}</p>

      <h3 className="mt-1 text-2xl font-extrabold text-slate-900">{value}</h3>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
};

// Education and experience overview
const OverviewCard = ({
  title,
  subtitle,
  icon: Icon,
  items,
  getTitle,
  getSubtitle,
  emptyMessage,
  link,
}) => {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={21} />
        </div>

        <div>
          <h2 className="font-extrabold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {items?.length ? (
          items.slice(0, 3).map((item) => (
            <div
              key={item._id}
              className="flex items-start gap-3 border-b border-slate-50 pb-4 last:border-0"
            >
              <div className="mt-1 rounded-full bg-emerald-50 p-1.5 text-emerald-600">
                <CheckCircle2 size={14} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  {getTitle(item)}
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  {getSubtitle(item)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-5 text-center">
            <p className="text-sm text-slate-400">{emptyMessage}</p>
          </div>
        )}
      </div>

      <Link
        to={link}
        className="mt-3 flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-800"
      >
        Manage {title.toLowerCase()}
        <ChevronRight size={15} />
      </Link>
    </div>
  );
};

export default CandidateDashboard;
