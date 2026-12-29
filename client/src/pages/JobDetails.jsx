import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BriefcaseBusiness,
  Clock,
  Building2,
  CheckCircle2,
  Send,
} from "lucide-react";

import api from "../services/api";

const JobDetails = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/applications/jobs/${jobId}`);
        setJob(response.data.job);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to retrieve job details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [jobId]);

  const handleApply = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post(
        `/applications/jobs/${jobId}/apply`,
        { coverLetter }
      );

      setSuccess(response.data.message);

      setTimeout(() => {
        navigate("/candidate/applications");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-5">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-900">
            Job vacancy unavailable
          </h2>
          <p className="mt-3 text-sm text-slate-500">{error}</p>
          <Link
            to="/jobs"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
          >
            Browse jobs
          </Link>
        </div>
      </div>
    );
  }

  const salary = job.salary?.minimum != null
    ? `${job.salary.currency || "ETB"} ${Number(job.salary.minimum).toLocaleString()}${
        job.salary.maximum != null
          ? ` – ${Number(job.salary.maximum).toLocaleString()}`
          : ""
      }`
    : job.salary?.isNegotiable
      ? "Negotiable"
      : "Not specified";

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link to="/candidate/dashboard">
            <h1 className="text-xl font-extrabold text-slate-900">
              Hire<span className="text-blue-600">Connect</span>
            </h1>
          </Link>

          <Link
            to="/jobs"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Browse vacancies
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-9">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to vacancies
        </Link>

        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_360px]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 size={27} />
              </div>

              <h1 className="mt-5 text-2xl font-extrabold text-slate-900 md:text-3xl">
                {job.title}
              </h1>

              <p className="mt-2 font-semibold text-blue-600">
                {job.employer?.companyName}
              </p>

              <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <MapPin size={16} />
                  {job.location}
                </span>

                <span className="flex items-center gap-2">
                  <BriefcaseBusiness size={16} />
                  {job.employmentType}
                </span>

                <span className="flex items-center gap-2">
                  <Clock size={16} />
                  {job.workplaceType}
                </span>
              </div>

              <div className="mt-7 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
                <Detail label="Experience level" value={job.experienceLevel} />
                <Detail label="Salary" value={salary} />
                <Detail label="Education" value={job.education || "Not specified"} />
                <Detail
                  label="Vacancies"
                  value={job.vacancies}
                />
                <Detail
                  label="Application deadline"
                  value={new Date(job.applicationDeadline).toLocaleDateString()}
                />
              </div>
            </div>

            <ContentSection title="Job description">
              {job.description}
            </ContentSection>

            <ContentSection title="Responsibilities">
              <BulletList items={job.responsibilities} />
            </ContentSection>

            <ContentSection title="Requirements">
              <BulletList items={job.requirements} />
            </ContentSection>

            <ContentSection title="Required skills">
              <div className="flex flex-wrap gap-2">
                {job.requiredSkills?.length ? (
                  job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">
                    No specific skills listed.
                  </p>
                )}
              </div>
            </ContentSection>
          </section>

          <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900">
              Apply for this position
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Submit your application and introduce yourself to the employer.
            </p>

            <form onSubmit={handleApply} className="mt-6">
              <label className="text-sm font-bold text-slate-700">
                Cover letter
              </label>

              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                maxLength={5000}
                rows={8}
                placeholder="Explain why you are interested in this opportunity and what you can contribute..."
                className="mt-3 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm leading-6 outline-none focus:border-blue-500"
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {coverLetter.length}/5000
              </p>

              {error && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {success && (
                <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={17} />
                {submitting ? "Submitting..." : "Submit application"}
              </button>
            </form>

            <div className="mt-5 flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-700">
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
              You can track your application progress from your candidate workspace.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

const Detail = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium text-slate-400">{label}</p>
    <p className="mt-1 text-sm font-bold text-slate-800">{value}</p>
  </div>
);

const ContentSection = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-100 bg-white p-6">
    <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
    <div className="mt-4 text-sm leading-7 text-slate-600">{children}</div>
  </section>
);

const BulletList = ({ items }) => (
  items?.length ? (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3">
          <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-sm text-slate-400">No information provided.</p>
  )
);

export default JobDetails;