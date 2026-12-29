import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Clock,
  ArrowUpRight,
  Filter,
  X,
} from "lucide-react";

import api from "../services/api";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [workplaceType, setWorkplaceType] = useState("");

  const fetchJobs = async (filters = {
  search,
  location,
  employmentType,
  workplaceType,
}) => {
  setLoading(true);
  setError("");

  try {
    const params = {};

    if (filters.search.trim()) {
      params.search = filters.search.trim();
    }

    if (filters.location.trim()) {
      params.location = filters.location.trim();
    }

    if (filters.employmentType) {
      params.employmentType = filters.employmentType;
    }

    if (filters.workplaceType) {
      params.workplaceType = filters.workplaceType;
    }

    const response = await api.get("/applications/jobs", { params });

    setJobs(response.data.jobs || []);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to retrieve available vacancies."
    );
  } finally {
    setLoading(false);
  }
};

 useEffect(() => {
  let isMounted = true;

  const loadJobs = async () => {
    try {
      const response = await api.get("/applications/jobs");

      if (isMounted) {
        setJobs(response.data.jobs || []);
      }
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message ||
            "Unable to retrieve available vacancies."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  loadJobs();

  return () => {
    isMounted = false;
  };
}, []);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchJobs();
  };

const clearFilters = () => {
  setSearch("");
  setLocation("");
  setEmploymentType("");
  setWorkplaceType("");

  fetchJobs({
    search: "",
    location: "",
    employmentType: "",
    workplaceType: "",
  });
};

  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link to="/candidate/dashboard">
            <h1 className="text-xl font-extrabold text-slate-900">
              Hire<span className="text-blue-600">Connect</span>
            </h1>
          </Link>

          <nav className="flex items-center gap-4 text-sm font-semibold">
            <Link to="/candidate/dashboard" className="text-slate-500 hover:text-blue-600">
              Dashboard
            </Link>
            <Link to="/candidate/applications" className="text-slate-500 hover:text-blue-600">
              My Applications
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <section className="mb-8">
          <span className="text-sm font-bold text-blue-600">
            CAREER OPPORTUNITIES
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
            Find your next opportunity.
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            Discover available positions, explore companies and find
            opportunities that match your professional goals.
          </p>
        </section>

        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title or keywords"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 text-slate-400" size={18} />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All employment types</option>
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
              <option>Temporary</option>
              <option>Freelance</option>
            </select>

            <select
              value={workplaceType}
              onChange={(e) => setWorkplaceType(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All workplace types</option>
              <option>On-site</option>
              <option>Remote</option>
              <option>Hybrid</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-600"
            >
              <X size={16} />
              Clear filters
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              <Filter size={17} />
              Search jobs
            </button>
          </div>
        </form>

        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">
              Available vacancies
            </h3>

            <span className="text-sm text-slate-400">
              {jobs.length} opportunities
            </span>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-20 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm text-slate-500">
                Finding opportunities...
              </p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center">
              <BriefcaseBusiness className="mx-auto text-slate-300" size={40} />
              <h3 className="mt-4 font-bold text-slate-800">
                No matching vacancies found
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Try changing your search terms or filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {jobs.map((job) => (
                <article
                  key={job._id}
                  className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      Accepting applications
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                    {job.title}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-blue-600">
                    {job.employer?.companyName || "Company"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {job.location}
                    </span>

                    <span className="flex items-center gap-1">
                      <BriefcaseBusiness size={14} />
                      {job.employmentType}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {job.workplaceType}
                    </span>
                  </div>

                  <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-500">
                    {job.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                    <div>
                      <p className="text-xs text-slate-400">Experience</p>
                      <p className="mt-1 text-sm font-bold text-slate-700">
                        {job.experienceLevel}
                      </p>
                    </div>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      View details
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Jobs;