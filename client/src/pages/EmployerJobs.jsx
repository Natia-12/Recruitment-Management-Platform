import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  CirclePlus,
  Edit3,
  FileText,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
  X,
  Users,
  XCircle,
  LogOut,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/useAuth";
function Field({
  label,
  name,
  type = "text",
  required = false,
  children,
  form,
  handleChange,
  ...props
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {children || (
        <input
          id={name}
          name={name}
          type={type}
          value={form[name]}
          onChange={handleChange}
          required={required}
          {...props}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
        />
      )}
    </div>
  );
}

const emptyForm = {
  title: "",
  department: "",
  employmentType: "Full-time",
  workplaceType: "On-site",
  location: "",
  description: "",
  responsibilities: "",
  requirements: "",
  requiredSkills: "",
  experienceLevel: "Entry Level",
  education: "",
  minimumSalary: "",
  maximumSalary: "",
  isNegotiable: false,
  vacancies: 1,
  applicationDeadline: "",
};

const getJobs = (data) => {
  if (Array.isArray(data?.jobs)) return data.jobs;
  if (Array.isArray(data?.data?.jobs)) return data.data.jobs;
  return [];
};

const toLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const formatDate = (date) => {
  if (!date) return "Not specified";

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

function EmployerJobs() {
  const { user, logout } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadJobs = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);

    setError("");

    try {
      const response = await api.get("/employers/jobs");
      setJobs(getJobs(response.data));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your job vacancies.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadJobs(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadJobs]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (job) => {
    setEditingId(job._id);

    setForm({
      title: job.title || "",
      department: job.department || "",
      employmentType: job.employmentType || "Full-time",
      workplaceType: job.workplaceType || "On-site",
      location: job.location || "",
      description: job.description || "",
      responsibilities: (job.responsibilities || []).join("\n"),
      requirements: (job.requirements || []).join("\n"),
      requiredSkills: (job.requiredSkills || []).join("\n"),
      experienceLevel: job.experienceLevel || "Entry Level",
      education: job.education || "",
      minimumSalary: job.salary?.minimum ?? "",
      maximumSalary: job.salary?.maximum ?? "",
      isNegotiable: job.salary?.isNegotiable || false,
      vacancies: job.vacancies || 1,
      applicationDeadline: job.applicationDeadline
        ? new Date(job.applicationDeadline).toISOString().slice(0, 10)
        : "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const salary = {
      minimum: form.minimumSalary === "" ? null : Number(form.minimumSalary),
      maximum: form.maximumSalary === "" ? null : Number(form.maximumSalary),
      currency: "ETB",
      isNegotiable: form.isNegotiable,
    };

    const payload = {
      title: form.title.trim(),
      department: form.department.trim(),
      employmentType: form.employmentType,
      workplaceType: form.workplaceType,
      location: form.location.trim(),
      description: form.description.trim(),
      responsibilities: toLines(form.responsibilities),
      requirements: toLines(form.requirements),
      requiredSkills: toLines(form.requiredSkills),
      experienceLevel: form.experienceLevel,
      education: form.education.trim(),
      salary,
      vacancies: Number(form.vacancies),
      applicationDeadline: form.applicationDeadline,
    };

    try {
      if (editingId) {
        const response = await api.put(`/employers/jobs/${editingId}`, payload);

        setSuccess(
          response.data.message || "Job vacancy updated successfully.",
        );
      } else {
        const response = await api.post("/employers/jobs", payload);

        setSuccess(
          response.data.message || "Job vacancy created successfully.",
        );
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await loadJobs(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your job vacancy. Please check your information.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleJobAction = async (job, action) => {
    const actionMessages = {
      publish: "Publish this vacancy?",
      close: "Close this vacancy? Candidates will no longer be able to apply.",
      delete: "Permanently delete this vacancy?",
    };

    if (!window.confirm(actionMessages[action])) return;

    setActionId(job._id);
    setError("");
    setSuccess("");

    try {
      let response;

      if (action === "publish") {
        response = await api.patch(`/employers/jobs/${job._id}/publish`);
      } else if (action === "close") {
        response = await api.patch(`/employers/jobs/${job._id}/close`);
      } else {
        response = await api.delete(`/employers/jobs/${job._id}`);
      }

      setSuccess(response.data.message || "Job vacancy updated successfully.");

      await loadJobs(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "The requested action could not be completed.",
      );
    } finally {
      setActionId(null);
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = filter === "all" || job.status === filter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      job.title?.toLowerCase().includes(searchText) ||
      job.department?.toLowerCase().includes(searchText) ||
      job.location?.toLowerCase().includes(searchText);

    return matchesStatus && matchesSearch;
  });
  return (
    <div className="min-h-screen bg-[#F6F8FC]">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-100 bg-white lg:flex">
          <div className="border-b border-slate-100 px-6 py-7">
            <Link to="/" className="text-2xl font-extrabold text-blue-700">
              HireConnect<span className="text-orange-500">.</span>
            </Link>
            <p className="mt-1 text-xs text-slate-400">Employer workspace</p>
          </div>

          <nav className="flex-1 space-y-2 px-4 py-6">
            <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Workspace
            </p>

            <Link
              to="/employer/dashboard"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <BriefcaseBusiness size={19} />
              Dashboard
            </Link>

            <Link
              to="/employer/jobs"
              className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
            >
              <FileText size={19} />
              Job vacancies
            </Link>

            <Link
              to="/employer/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Building2 size={19} />
              Company profile
            </Link>
          </nav>

          <div className="border-t border-slate-100 p-4">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={19} />
              Sign out
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-7 lg:px-10">
            <div>
              <Link
                to="/employer/dashboard"
                className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
              >
                <ArrowLeft size={17} />
                Dashboard
              </Link>
              <h1 className="mt-1 text-lg font-extrabold text-slate-900">
                Job management
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-sm font-semibold text-slate-600 sm:block">
                {user?.fullName}
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {user?.fullName?.charAt(0)?.toUpperCase() || "E"}
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-7 lg:px-10">
            {/* HEADING */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Your job vacancies
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Create and manage your company's recruitment opportunities.
                </p>
              </div>

              <button
                onClick={openCreateForm}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800"
              >
                <CirclePlus size={19} />
                Create vacancy
              </button>
            </section>

            {/* MESSAGES */}
            {error && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <span>{error}</span>
                <button onClick={() => setError("")}>
                  <X size={18} />
                </button>
              </div>
            )}

            {success && (
              <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                <span>{success}</span>
                <button onClick={() => setSuccess("")}>
                  <X size={18} />
                </button>
              </div>
            )}

            {/* FILTERS */}
            <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    placeholder="Search by job title, department or location..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="all">All vacancies</option>
                  <option value="published">Published</option>
                  <option value="draft">Drafts</option>
                  <option value="closed">Closed</option>
                </select>

                <button
                  onClick={() => loadJobs()}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>
            </section>

            {/* JOB LIST */}
            <section className="space-y-4">
              {loading ? (
                <div className="rounded-2xl border border-slate-100 bg-white py-16 text-center">
                  <LoaderCircle
                    className="mx-auto animate-spin text-blue-600"
                    size={30}
                  />
                  <p className="mt-3 text-sm text-slate-500">
                    Loading your vacancies...
                  </p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <BriefcaseBusiness size={29} />
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                    {jobs.length === 0
                      ? "No vacancies created yet"
                      : "No matching vacancies"}
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    {jobs.length === 0
                      ? "Create your first job vacancy to start organizing your recruitment activities."
                      : "Try another search term or change the status filter."}
                  </p>

                  {jobs.length === 0 && (
                    <button
                      onClick={openCreateForm}
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800"
                    >
                      <CirclePlus size={18} />
                      Create your first vacancy
                    </button>
                  )}
                </div>
              ) : (
                filteredJobs.map((job) => (
                  <article
                    key={job._id}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-extrabold text-slate-900">
                            {job.title}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                              statusStyles[job.status] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {job.status}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} />
                            {job.location}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <BriefcaseBusiness size={15} />
                            {job.employmentType}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            Deadline: {formatDate(job.applicationDeadline)}
                          </span>
                        </div>

                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                          {job.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {job.department && (
                            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                              {job.department}
                            </span>
                          )}

                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {job.workplaceType}
                          </span>

                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {job.experienceLevel}
                          </span>
                        </div>
                      </div>

                      {/* ACTIONS */}
                      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        <Link
                          to={`/employer/jobs/${job._id}/applicants`}
                          className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                        >
                          <Users size={15} />
                          Applicants
                        </Link>
                        {job.status !== "closed" && (
                          <button
                            onClick={() => openEditForm(job)}
                            disabled={actionId === job._id}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                          >
                            <Edit3 size={15} />
                            Edit
                          </button>
                        )}

                        {job.status === "draft" && (
                          <button
                            onClick={() => handleJobAction(job, "publish")}
                            disabled={actionId === job._id}
                            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 size={15} />
                            Publish
                          </button>
                        )}

                        {job.status === "published" && (
                          <button
                            onClick={() => handleJobAction(job, "close")}
                            disabled={actionId === job._id}
                            className="flex items-center gap-2 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-50"
                          >
                            <XCircle size={15} />
                            Close
                          </button>
                        )}

                        <button
                          onClick={() => handleJobAction(job, "delete")}
                          disabled={actionId === job._id}
                          className="flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {actionId === job._id ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </section>

            <footer className="border-t border-slate-200 py-5 text-xs text-slate-400">
              © {new Date().getFullYear()} HireConnect. Employer job management.
            </footer>
          </div>
        </main>
      </div>

      {/* CREATE / EDIT FORM MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 py-6 sm:p-6">
          <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-slate-100 bg-white px-5 py-5 sm:px-7">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {editingId ? "Edit job vacancy" : "Create job vacancy"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Complete the information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
              {/* BASIC DETAILS */}
              <section>
                <h3 className="mb-4 font-bold text-slate-900">
                  Basic information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Job title"
                    name="title"
                    required
                    placeholder="e.g. Frontend Developer"
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Department"
                    name="department"
                    placeholder="e.g. Information Technology"
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Employment type"
                    name="employmentType"
                    required
                  >
                    <select
                      id="employmentType"
                      name="employmentType"
                      value={form.employmentType}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {[
                        "Full-time",
                        "Part-time",
                        "Contract",
                        "Internship",
                        "Temporary",
                        "Freelance",
                      ].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Workplace type"
                    name="workplaceType"
                  >
                    <select
                      id="workplaceType"
                      name="workplaceType"
                      value={form.workplaceType}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {["On-site", "Remote", "Hybrid"].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Job location"
                    name="location"
                    required
                    placeholder="e.g. Addis Ababa"
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Experience level"
                    name="experienceLevel"
                  >
                    <select
                      id="experienceLevel"
                      name="experienceLevel"
                      value={form.experienceLevel}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                      {[
                        "Entry Level",
                        "Junior",
                        "Mid Level",
                        "Senior",
                        "Manager",
                        "Executive",
                      ].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </section>

              {/* DESCRIPTION */}
              <section>
                <h3 className="mb-4 font-bold text-slate-900">
                  Job description
                </h3>

                <Field
                  form={form}
                  handleChange={handleChange}
                  label="Description"
                  name="description"
                  required
                >
                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    rows={5}
                    maxLength={10000}
                    placeholder="Describe the position, your company expectations, and the opportunity..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </Field>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Responsibilities (one per line)"
                    name="responsibilities"
                  >
                    <textarea
                      id="responsibilities"
                      name="responsibilities"
                      value={form.responsibilities}
                      onChange={handleChange}
                      rows={4}
                      placeholder={
                        "Develop applications\nMaintain existing systems\nCollaborate with teams"
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </Field>

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Requirements (one per line)"
                    name="requirements"
                  >
                    <textarea
                      id="requirements"
                      name="requirements"
                      value={form.requirements}
                      onChange={handleChange}
                      rows={4}
                      placeholder={
                        "Relevant degree or experience\nGood communication skills"
                      }
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </Field>
                </div>

                <div className="mt-4">
                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Required skills (one per line)"
                    name="requiredSkills"
                  >
                    <textarea
                      id="requiredSkills"
                      name="requiredSkills"
                      value={form.requiredSkills}
                      onChange={handleChange}
                      rows={3}
                      placeholder={"JavaScript\nReact\nNode.js\nMongoDB"}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                    />
                  </Field>
                </div>

                <div className="mt-4">
                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Education requirements"
                    name="education"
                    placeholder="e.g. Bachelor's degree in Computer Science"
                  />
                </div>
              </section>

              {/* SALARY AND DEADLINE */}
              <section>
                <h3 className="mb-4 font-bold text-slate-900">
                  Compensation and application
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Minimum salary (ETB)"
                    name="minimumSalary"
                    type="number"
                    min="0"
                    placeholder="e.g. 15000"
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Maximum salary (ETB)"
                    name="maximumSalary"
                    type="number"
                    min="0"
                    placeholder="e.g. 25000"
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Number of vacancies"
                    name="vacancies"
                    type="number"
                    min="1"
                    required
                  />

                  <Field
                    form={form}
                    handleChange={handleChange}
                    label="Application deadline"
                    name="applicationDeadline"
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </div>

                <label className="mt-4 flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    name="isNegotiable"
                    checked={form.isNegotiable}
                    onChange={handleChange}
                    className="h-4 w-4 accent-blue-700"
                  />
                  Salary is negotiable
                </label>
              </section>

              {/* FORM ERROR */}
              {error && (
                <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* BUTTONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Create draft vacancy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployerJobs;
