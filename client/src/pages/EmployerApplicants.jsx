import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  ExternalLink,
  FileText,
  LoaderCircle,
  Mail,
  MapPin,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from "lucide-react";

import api from "../services/api";

const statuses = [
  "submitted",
  "under_review",
  "shortlisted",
  "interview",
  "accepted",
  "rejected",
];

const statusStyles = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  shortlisted: "bg-purple-50 text-purple-700",
  interview: "bg-indigo-50 text-indigo-700",
  accepted: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-gray-100 text-gray-600",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const EmployerApplicants = () => {
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [notes, setNotes] = useState({});

  const loadApplicants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/applications/employer/jobs/${jobId}`
      );

      setJob(response.data.job);
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load applicants. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          `/applications/employer/jobs/${jobId}`
        );

        if (active) {
          setJob(response.data.job);
          setApplications(response.data.applications || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load applicants."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [jobId]);


  const downloadResume = async (application) => {
    try {
      setDownloadingId(application._id);

      const response = await api.get(
        `/applications/employer/${application._id}/resume`,
        { responseType: "blob" }
      );

      const blobUrl = window.URL.createObjectURL(response.data);
      const anchor = document.createElement("a");

      anchor.href = blobUrl;
      anchor.download =
        application.resumeSnapshot?.originalName ||
        "candidate-resume.pdf";

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to download this candidate's CV."
      );
    } finally {
      setDownloadingId(null);
    }
  };
  const updateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);

      const note = notes[applicationId] || "";

      await api.patch(
        `/applications/employer/${applicationId}/status`,
        { status, note }
      );

      await loadApplicants();

      setNotes((previous) => ({
        ...previous,
        [applicationId]: "",
      }));
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredApplications = applications.filter((application) => {
    const candidate = application.candidate || {};
    const profile = application.candidateProfile || {};

    const name = candidate.fullName || "";
    const email = candidate.email || "";
    const title = profile.professionalTitle || "";

    const matchesSearch = `${name} ${email} ${title}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      filter === "all" || application.status === filter;

    return matchesSearch && matchesStatus;
  });

  const countStatus = (status) =>
    applications.filter((item) => item.status === status).length;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <LoaderCircle className="animate-spin text-blue-600" size={36} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <XCircle className="mx-auto mb-4 text-red-500" size={42} />
          <h2 className="text-xl font-bold text-slate-900">
            Unable to load applicants
          </h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>

          <button
            onClick={loadApplicants}
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div>
            <Link
              to="/employer/jobs"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600"
            >
              <ArrowLeft size={16} />
              Back to vacancies
            </Link>

            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Applicants
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review and manage candidates for this vacancy.
            </p>
          </div>

          <button
            onClick={loadApplicants}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={25} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900">
                {job?.title || "Vacancy"}
              </h2>

              <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPin size={15} />
                  {job?.location || "Location not specified"}
                </span>

                <span className="flex items-center gap-1.5">
                  <CalendarDays size={15} />
                  Deadline: {formatDate(job?.applicationDeadline)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Total applicants",
              value: applications.length,
              icon: Users,
              color: "text-blue-600 bg-blue-50",
            },
            {
              label: "Under review",
              value: countStatus("under_review"),
              icon: Clock3,
              color: "text-amber-600 bg-amber-50",
            },
            {
              label: "Shortlisted",
              value: countStatus("shortlisted"),
              icon: CheckCircle2,
              color: "text-purple-600 bg-purple-50",
            },
            {
              label: "Accepted",
              value: countStatus("accepted"),
              icon: CheckCircle2,
              color: "text-green-600 bg-green-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className={`mb-3 inline-flex rounded-xl p-2 ${item.color}`}>
                  <Icon size={20} />
                </div>

                <p className="text-2xl font-bold text-slate-900">
                  {item.value}
                </p>

                <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                  {item.label}
                </p>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search candidates by name, email or title..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All applications</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {formatStatus(status)}
                </option>
              ))}

              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Candidate applications
            </h2>

            <span className="text-sm text-slate-500">
              {filteredApplications.length} found
            </span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <Users className="mx-auto mb-3 text-slate-400" size={38} />

              <h3 className="font-semibold text-slate-800">
                No applications found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Applications matching your search will appear here.
              </p>
            </div>
          ) : (
            filteredApplications.map((application) => {
              const candidate = application.candidate || {};
              const profile = application.candidateProfile || {};

              const finalStatus = [
                "accepted",
                "rejected",
                "withdrawn",
              ].includes(application.status);

              return (
                <article
                  key={application._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
                          {(candidate.fullName || "C")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900">
                            {candidate.fullName || "Candidate"}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {profile.professionalTitle ||
                              "Professional candidate"}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Mail size={13} />
                              {candidate.email || "Email unavailable"}
                            </span>

                            {profile.location && (
                              <span className="flex items-center gap-1">
                                <MapPin size={13} />
                                {profile.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start sm:justify-end">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            statusStyles[application.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {formatStatus(application.status)}
                        </span>
                      </div>
                    </div>

                    {profile.summary && (
                      <div className="mt-5">
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                          Professional summary
                        </h4>

                        <p className="text-sm leading-6 text-slate-600">
                          {profile.summary}
                        </p>
                      </div>
                    )}

                    {profile.skills?.length > 0 && (
                      <div className="mt-5">
                        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                          Skills
                        </h4>

                        <div className="flex flex-wrap gap-2">
                          {profile.skills.map((skill, index) => (
                            <span
                              key={`${skill}-${index}`}
                              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                            >
                              {typeof skill === "string"
                                ? skill
                                : skill.name || skill.title || "Skill"}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {application.coverLetter && (
                      <div className="mt-5 rounded-xl bg-slate-50 p-4">
                        <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                          <FileText size={16} />
                          Cover letter
                        </h4>

                        <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                          {application.coverLetter}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>
                        Applied: {formatDate(application.appliedAt)}
                      </span>

                      {application.resumeSnapshot?.originalName && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1">
                            <FileText size={14} />
                            {application.resumeSnapshot.originalName}
                          </span>

                          <button
                            type="button"
                            onClick={() => downloadResume(application)}
                            disabled={downloadingId === application._id}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {downloadingId === application._id ? (
                              <LoaderCircle size={14} className="animate-spin" />
                            ) : (
                              <Download size={14} />
                            )}
                            {downloadingId === application._id
                              ? "Downloading..."
                              : "Download CV"}
                          </button>
                        </div>
                      )}

                      {profile.portfolioUrl && (
                        <a
                          href={profile.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          Portfolio <ExternalLink size={12} />
                        </a>
                      )}

                      {profile.linkedInUrl && (
                        <a
                          href={profile.linkedInUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          LinkedIn <ExternalLink size={12} />
                        </a>
                      )}

                      {profile.githubUrl && (
                        <a
                          href={profile.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 font-semibold text-blue-600 hover:underline"
                        >
                          GitHub <ExternalLink size={12} />
                        </a>
                      )}
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <h4 className="mb-3 text-sm font-bold text-slate-800">
                        Recruitment decision
                      </h4>

                      {finalStatus ? (
                        <p className="text-sm text-slate-500">
                          This application has reached a final status and can no longer be updated.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          <textarea
                            value={notes[application._id] || ""}
                            onChange={(event) =>
                              setNotes((previous) => ({
                                ...previous,
                                [application._id]: event.target.value,
                              }))
                            }
                            maxLength={1000}
                            rows={2}
                            placeholder="Add an internal recruitment note (optional)..."
                            className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />

                          <div className="flex flex-col gap-3 sm:flex-row">
                            <select
                              id={`status-${application._id}`}
                              defaultValue={application.status}
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                            >
                              {statuses.map((status) => (
                                <option key={status} value={status}>
                                  {formatStatus(status)}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() => {
                                const select = document.getElementById(
                                  `status-${application._id}`
                                );

                                updateStatus(
                                  application._id,
                                  select.value
                                );
                              }}
                              disabled={updatingId === application._id}
                              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {updatingId === application._id ? (
                                <LoaderCircle
                                  size={17}
                                  className="animate-spin"
                                />
                              ) : (
                                <CheckCircle2 size={17} />
                              )}

                              Update status
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
};

export default EmployerApplicants;