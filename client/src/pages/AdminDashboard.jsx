import { useCallback, useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Building2,
  BriefcaseBusiness,
  FileText,
  Activity,
  ShieldCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  Ban,
  UserCheck,
  LogOut,
  Menu,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "employers", label: "Employers", icon: Building2 },
  { id: "jobs", label: "Job vacancies", icon: BriefcaseBusiness },
  { id: "applications", label: "Applications", icon: FileText },
  { id: "activity", label: "Activity log", icon: Activity },
];

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

const formatStatus = (value) =>
  value ? value.replace(/_/g, " ") : "—";

function StatusBadge({ value }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700",
    inactive: "bg-red-50 text-red-700",
    pending: "bg-amber-50 text-amber-700",
    verified: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
    published: "bg-blue-50 text-blue-700",
    draft: "bg-slate-100 text-slate-600",
    closed: "bg-red-50 text-red-700",
    submitted: "bg-blue-50 text-blue-700",
    under_review: "bg-amber-50 text-amber-700",
    shortlisted: "bg-violet-50 text-violet-700",
    interview: "bg-indigo-50 text-indigo-700",
    accepted: "bg-emerald-50 text-emerald-700",
    withdrawn: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${
        styles[value] || "bg-slate-100 text-slate-600"
      }`}
    >
      {formatStatus(value)}
    </span>
  );
}

function StatCard({ title, value, description, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {value ?? 0}
          </p>
          <p className="mt-2 text-xs text-slate-400">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${accent}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-200 px-6 py-12 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

function AdminDashboard() {
  const [section, setSection] = useState("overview");
  const [stats, setStats] = useState({});
  const [rows, setRows] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const { logout } = useAuth();

  const loadOverview = useCallback(async () => {
    const response = await api.get("/admin/dashboard");
    setStats(response.data.stats || {});
    setRecentApplications(response.data.recentApplications || []);
    setRecentActivity(response.data.recentActivity || []);
  }, []);

  const loadSection = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      if (section === "overview") {
        await loadOverview();
        return;
      }

      const endpoints = {
        users: "/admin/users",
        employers: "/admin/employers",
        jobs: "/admin/jobs",
        applications: "/admin/applications",
        activity: "/admin/activity",
      };

      const params = { page, limit: 10 };

      if (section === "users") {
        if (search.trim()) params.search = search.trim();
        if (filter !== "all") {
          if (["candidate", "employer"].includes(filter)) params.role = filter;
          else params.status = filter;
        }
      }

      if (section === "employers" && filter !== "all") {
        params.verificationStatus = filter;
      }

      if (["jobs", "applications"].includes(section) && filter !== "all") {
        params.status = filter;
      }

      const response = await api.get(endpoints[section], { params });
      const data = response.data;

      const dataKeys = {
        users: "users",
        employers: "employers",
        jobs: "jobs",
        applications: "applications",
        activity: "activities",
      };

      setRows(data[dataKeys[section]] || []);
      setTotal(data.total || 0);
      setPages(data.pages || 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load administrator data."
      );
    } finally {
      setLoading(false);
    }
  }, [section, page, filter, search, loadOverview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSection();
    }, 150);

    return () => clearTimeout(timer);
  }, [loadSection]);

  const changeSection = (next) => {
    setSection(next);
    setPage(1);
    setFilter("all");
    setSearch("");
    setMobileMenu(false);
  };

  const performAction = async (request, successMessage) => {
    try {
      setError("");
      await request();
      setNotice(successMessage);

      if (section === "overview") {
        await loadOverview();
      } else {
        await loadSection();
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "The action could not be completed."
      );
    }
  };

  const updateUser = (user) => {
    const nextStatus = !user.isActive;
    const action = nextStatus ? "activate" : "deactivate";

    if (!window.confirm(`Are you sure you want to ${action} ${user.fullName}'s account?`)) {
      return;
    }

    performAction(
      () => api.patch(`/admin/users/${user._id}/status`, {
        isActive: nextStatus,
      }),
      `User account ${action}d successfully.`
    );
  };

  const verifyEmployer = (employer, verificationStatus) => {
    const label = verificationStatus === "verified" ? "verify" : "reject";

    if (!window.confirm(`Are you sure you want to ${label} ${employer.companyName}?`)) {
      return;
    }

    performAction(
      () =>
        api.patch(`/admin/employers/${employer._id}/verification`, {
          verificationStatus,
        }),
      `Employer ${label === "verify" ? "verified" : "rejected"} successfully.`
    );
  };

  const closeJob = (job) => {
    if (!window.confirm(`Close the vacancy "${job.title}"? This cannot be undone from this dashboard.`)) {
      return;
    }

    performAction(
      () => api.patch(`/admin/jobs/${job._id}/close`),
      "Job vacancy closed successfully."
    );
  };

  const activeNavigation = navigation.find((item) => item.id === section);

  const renderOverview = () => (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total users" value={stats.totalUsers} description="Candidate and employer accounts" icon={Users} accent="bg-blue-50 text-blue-600" />
        <StatCard title="Candidates" value={stats.candidates} description="Registered job seekers" icon={UserCheck} accent="bg-violet-50 text-violet-600" />
        <StatCard title="Employers" value={stats.employers} description="Registered organizations" icon={Building2} accent="bg-amber-50 text-amber-600" />
        <StatCard title="Applications" value={stats.totalApplications} description="All submitted applications" icon={FileText} accent="bg-emerald-50 text-emerald-600" />
        <StatCard title="Published jobs" value={stats.publishedJobs} description="Currently published vacancies" icon={BriefcaseBusiness} accent="bg-cyan-50 text-cyan-600" />
        <StatCard title="Pending verification" value={stats.pendingEmployers} description="Employers awaiting review" icon={ShieldCheck} accent="bg-orange-50 text-orange-600" />
        <StatCard title="Verified employers" value={stats.verifiedEmployers} description="Approved company profiles" icon={CheckCircle2} accent="bg-green-50 text-green-600" />
        <StatCard title="Closed jobs" value={stats.closedJobs} description="Closed or moderated vacancies" icon={Ban} accent="bg-rose-50 text-rose-600" />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Recent applications</h3>
          <div className="mt-4 space-y-4">
            {recentApplications.length ? recentApplications.map((item) => (
              <div key={item._id} className="flex items-center justify-between gap-3 border-b border-slate-50 pb-3 last:border-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{item.candidate?.fullName || "Candidate"}</p>
                  <p className="truncate text-xs text-slate-500">{item.job?.title || "Job vacancy"} · {item.employer?.companyName || "Employer"}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatDate(item.createdAt)}</p>
                </div>
                <StatusBadge value={item.status} />
              </div>
            )) : <EmptyState message="No applications available yet." />}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-900">Recent administrator activity</h3>
          <div className="mt-4 space-y-4">
            {recentActivity.length ? recentActivity.map((item) => (
              <div key={item._id} className="border-b border-slate-50 pb-3 last:border-0">
                <p className="text-sm font-semibold text-slate-800">{formatStatus(item.action)}</p>
                <p className="mt-1 text-xs text-slate-500">{item.actor?.fullName || "Administrator"} · {item.details || item.targetType}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDate(item.createdAt)}</p>
              </div>
            )) : <EmptyState message="No administrator activity recorded yet." />}
          </div>
        </section>
      </div>
    </>
  );

  const renderUsers = () => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[750px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((user) => (
            <tr key={user._id}>
              <td className="px-4 py-4">
                <p className="font-semibold text-slate-800">{user.fullName}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </td>
              <td className="px-4 py-4 capitalize">{user.role}</td>
              <td className="px-4 py-4">{user.phone || "—"}</td>
              <td className="px-4 py-4">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-4"><StatusBadge value={user.isActive ? "active" : "inactive"} /></td>
              <td className="px-4 py-4">
                <button onClick={() => updateUser(user)} className={`rounded-lg px-3 py-2 text-xs font-bold ${user.isActive ? "bg-red-50 text-red-700 hover:bg-red-100" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}>
                  {user.isActive ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState message="No users match the selected filters." />}
    </div>
  );

  const renderEmployers = () => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Account owner</th>
            <th className="px-4 py-3">Industry</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Verification</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((employer) => (
            <tr key={employer._id}>
              <td className="px-4 py-4 font-semibold text-slate-800">{employer.companyName || "Unnamed company"}</td>
              <td className="px-4 py-4">
                <p>{employer.user?.fullName || "—"}</p>
                <p className="text-xs text-slate-500">{employer.user?.email || ""}</p>
              </td>
              <td className="px-4 py-4">{employer.industry || "—"}</td>
              <td className="px-4 py-4">{employer.location || "—"}</td>
              <td className="px-4 py-4"><StatusBadge value={employer.verificationStatus} /></td>
              <td className="px-4 py-4">
                <div className="flex gap-2">
                  <button onClick={() => verifyEmployer(employer, "verified")} disabled={employer.verificationStatus === "verified"} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-40">
                    Verify
                  </button>
                  <button onClick={() => verifyEmployer(employer, "rejected")} disabled={employer.verificationStatus === "rejected"} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-40">
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState message="No employer profiles found." />}
    </div>
  );

  const renderJobs = () => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Vacancy</th>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Location</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Moderation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((job) => (
            <tr key={job._id}>
              <td className="px-4 py-4 font-semibold text-slate-800">{job.title}</td>
              <td className="px-4 py-4">{job.employer?.companyName || "—"}</td>
              <td className="px-4 py-4">{job.location || "—"}</td>
              <td className="px-4 py-4">{formatDate(job.createdAt)}</td>
              <td className="px-4 py-4"><StatusBadge value={job.status} /></td>
              <td className="px-4 py-4">
                <button onClick={() => closeJob(job)} disabled={job.status === "closed"} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-40">
                  Close vacancy
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState message="No job vacancies found." />}
    </div>
  );

  const renderApplications = () => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Candidate</th>
            <th className="px-4 py-3">Job</th>
            <th className="px-4 py-3">Employer</th>
            <th className="px-4 py-3">Submitted</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((application) => (
            <tr key={application._id}>
              <td className="px-4 py-4">
                <p className="font-semibold text-slate-800">{application.candidate?.fullName || "—"}</p>
                <p className="text-xs text-slate-500">{application.candidate?.email || ""}</p>
              </td>
              <td className="px-4 py-4">{application.job?.title || "—"}</td>
              <td className="px-4 py-4">{application.employer?.companyName || "—"}</td>
              <td className="px-4 py-4">{formatDate(application.appliedAt || application.createdAt)}</td>
              <td className="px-4 py-4"><StatusBadge value={application.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState message="No applications found." />}
    </div>
  );

  const renderActivity = () => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Administrator</th>
            <th className="px-4 py-3">Action</th>
            <th className="px-4 py-3">Target</th>
            <th className="px-4 py-3">Details</th>
            <th className="px-4 py-3">Date</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((activity) => (
            <tr key={activity._id}>
              <td className="px-4 py-4">{activity.actor?.fullName || "Administrator"}</td>
              <td className="px-4 py-4 font-semibold capitalize">{formatStatus(activity.action)}</td>
              <td className="px-4 py-4 capitalize">{activity.targetType}</td>
              <td className="px-4 py-4">{activity.details || "—"}</td>
              <td className="px-4 py-4">{formatDate(activity.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState message="No administrator activity recorded yet." />}
    </div>
  );

  const renderContent = () => {
    if (section === "overview") return renderOverview();
    if (section === "users") return renderUsers();
    if (section === "employers") return renderEmployers();
    if (section === "jobs") return renderJobs();
    if (section === "applications") return renderApplications();
    return renderActivity();
  };

  const filters = {
    users: [
      ["all", "All users"],
      ["candidate", "Candidates"],
      ["employer", "Employers"],
      ["active", "Active"],
      ["inactive", "Inactive"],
    ],
    employers: [
      ["all", "All employers"],
      ["pending", "Pending"],
      ["verified", "Verified"],
      ["rejected", "Rejected"],
    ],
    jobs: [
      ["all", "All jobs"],
      ["draft", "Draft"],
      ["published", "Published"],
      ["closed", "Closed"],
    ],
    applications: [
      ["all", "All applications"],
      ["submitted", "Submitted"],
      ["under_review", "Under review"],
      ["shortlisted", "Shortlisted"],
      ["interview", "Interview"],
      ["accepted", "Accepted"],
      ["rejected", "Rejected"],
      ["withdrawn", "Withdrawn"],
    ],
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
      <div className="flex min-h-screen">
        <aside className={`${mobileMenu ? "fixed inset-y-0 left-0 z-40 flex" : "hidden"} w-72 shrink-0 flex-col bg-white shadow-xl lg:static lg:flex lg:shadow-none`}>
          <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white"><ShieldCheck size={23} /></div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">HireConnect</p>
              <p className="text-xs font-medium text-slate-400">Administration</p>
            </div>
          </div>

          <div className="px-4 pt-7">
            <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">Platform management</p>
            <nav className="space-y-1">
              {navigation.map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => changeSection(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${section === id ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}>
                  <Icon size={19} />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-auto border-t border-slate-100 p-4">
            <div className="mb-4 rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-bold text-blue-800">Administrator access</p>
              <p className="mt-1 text-xs leading-5 text-blue-600">Manage accounts, verify employers, and oversee recruitment activity.</p>
            </div>
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600">
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </aside>

        {mobileMenu && <button aria-label="Close menu" onClick={() => setMobileMenu(false)} className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden" />}

        <main className="min-w-0 flex-1">
          <header className="flex min-h-20 items-center justify-between border-b border-slate-100 bg-white px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileMenu(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={21} /></button>
              <div>
                <p className="text-xs font-medium text-slate-400">HireConnect / Administration</p>
                <h1 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">{activeNavigation?.label || "Overview"}</h1>
              </div>
            </div>
            <button onClick={loadSection} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              <RefreshCw size={16} /> <span className="hidden sm:inline">Refresh</span>
            </button>
          </header>

          <div className="p-4 sm:p-7 lg:p-9">
            {error && <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
            {notice && <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {section === "overview" ? "Platform overview" : activeNavigation?.label}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {section === "overview" ? "Monitor HireConnect platform performance and activity." : `Manage and review ${activeNavigation?.label.toLowerCase()}.`}
                </p>
              </div>

              {section !== "overview" && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  {section === "users" && (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name or email" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 sm:w-56" />
                    </div>
                  )}
                  {filters[section] && (
                    <select value={filter} onChange={(event) => { setFilter(event.target.value); setPage(1); }} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-400">
                      {filters[section].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  )}
                </div>
              )}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-100 bg-white px-6 py-20 text-center text-sm text-slate-500">
                <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" size={25} />
                Loading platform data...
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5">
                  {renderContent()}
                </div>

                {section !== "overview" && (
                  <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
                    <p className="text-sm text-slate-500">Showing {rows.length} of {total} records</p>
                    <div className="flex items-center gap-3">
                      <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button>
                      <span className="text-sm text-slate-500">Page {page} of {pages}</span>
                      <button disabled={page >= pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;

