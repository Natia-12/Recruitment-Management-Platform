import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  MapPin,
  Clock,
  XCircle,
  FileText,
} from "lucide-react";

import api from "../services/api";

const statusStyles = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  shortlisted: "bg-purple-50 text-purple-700",
  interview: "bg-indigo-50 text-indigo-700",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-slate-100 text-slate-600",
};


const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
const CandidateApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);

  const fetchApplications = async () => {
    try {
      const response = await api.get("/applications/candidate");
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to retrieve your applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  let isMounted = true;

  const loadApplications = async () => {
    try {
      const response = await api.get("/applications/candidate");

      if (isMounted) {
        setApplications(response.data.applications || []);
      }
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message ||
            "Unable to retrieve your applications."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  loadApplications();

  return () => {
    isMounted = false;
  };
}, []);

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    setActionId(applicationId);
    setError("");

    try {
      await api.patch(
        `/applications/candidate/${applicationId}/withdraw`
      );

      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to withdraw your application."
      );
    } finally {
      setActionId(null);
    }
  };

  const formatStatus = (status) =>
    status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const activeCount = applications.filter(
    (application) =>
      !["accepted", "rejected", "withdrawn"].includes(application.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link to="/candidate/dashboard">
            <h1 className="text-xl font-extrabold text-slate-900">
              Hire<span className="text-blue-600">Connect</span>
            </h1>
          </Link>

          <nav className="flex gap-4 text-sm font-semibold">
            <Link
              to="/jobs"
              className="text-slate-500 hover:text-blue-600"
            >
              Find jobs
            </Link>
            <Link
              to="/candidate/dashboard"
              className="text-slate-500 hover:text-blue-600"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <section>
          <p className="text-sm font-bold text-blue-600">
            APPLICATION MANAGEMENT
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
            My applications
          </h2>

          <p className="mt-3 text-sm text-slate-500">
            Track your applications and follow your recruitment progress.
          </p>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label="Total applications" value={applications.length} />
          <Stat label="In progress" value={activeCount} />
          <Stat
            label="Accepted"
            value={applications.filter((a) => a.status === "accepted").length}
          />
        </section>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mt-9">
          <h3 className="mb-5 text-lg font-extrabold text-slate-900">
            Application history
          </h3>

          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading your applications...
              </p>
            </div>
          ) : applications.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
              <FileText className="mx-auto text-slate-300" size={42} />

              <h3 className="mt-4 font-bold text-slate-800">
                You haven't applied for any jobs yet.
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Explore available vacancies and submit your first application.
              </p>

              <Link
                to="/jobs"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                Explore jobs
                <ArrowUpRight size={17} />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {applications.map((application) => (
                <article
                  key={application._id}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
                    <div className="flex gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <BriefcaseBusiness size={22} />
                      </div>

                      <div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {application.job?.title || "Unavailable vacancy"}
                        </h3>

                        <p className="mt-1 text-sm font-semibold text-blue-600">
                          {application.employer?.companyName || "Company"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <MapPin size={14} />
                            {application.job?.location || "Location unavailable"}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock size={14} />
                            Applied{" "}
                            {formatDate(application.appliedAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${
                        statusStyles[application.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {formatStatus(application.status)}
                    </span>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Recruitment progress
                      </h4>

                      <span className="text-xs font-medium text-slate-400">
                        {application.statusHistory?.length || 0} status updates
                      </span>
                    </div>

                    <div className="mt-5 space-y-0">
                      {(application.statusHistory?.length
                        ? application.statusHistory
                        : [{
                            status: application.status,
                            changedAt: application.appliedAt,
                          }]
                      ).map((history, index, historyList) => (
                        <div
                          key={history._id || `${history.status}-${index}`}
                          className="relative flex gap-4 pb-5 last:pb-0"
                        >
                          {index !== historyList.length - 1 && (
                            <div className="absolute left-[11px] top-6 h-full w-0.5 bg-slate-100" />
                          )}

                          <div
                            className={`relative z-10 mt-1 h-6 w-6 shrink-0 rounded-full border-4 border-white ${
                              index === historyList.length - 1
                                ? "bg-blue-600 ring-2 ring-blue-100"
                                : "bg-emerald-500"
                            }`}
                          />

                          <div className="min-w-0 flex-1 rounded-xl bg-slate-50 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-800">
                                {formatStatus(history.status || "submitted")}
                              </span>

                              <span className="text-xs text-slate-400">
                                {formatDate(history.changedAt)}
                              </span>
                            </div>

                            {index === historyList.length - 1 && (
                              <p className="mt-1 text-xs font-medium text-blue-600">
                                Current application status
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>{application.coverLetter && (
                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-bold text-slate-500">
                        Your cover letter
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {application.coverLetter}
                      </p>
                    </div>
                  )}

                  {!["accepted", "rejected", "withdrawn"].includes(
                    application.status
                  ) && (
                    <div className="mt-5 flex justify-end">
                      <button
                        onClick={() => handleWithdraw(application._id)}
                        disabled={actionId === application._id}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        {actionId === application._id
                          ? "Withdrawing..."
                          : "Withdraw application"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

const Stat = ({ label, value }) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
    <p className="text-xs font-semibold text-slate-400">{label}</p>
    <h3 className="mt-3 text-3xl font-extrabold text-slate-900">{value}</h3>
  </div>
);

export default CandidateApplications;