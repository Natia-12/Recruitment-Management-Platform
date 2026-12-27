import { useMemo, useState } from "react";
import {
  ArrowRight,
  Search,
  MapPin,
  BriefcaseBusiness,
  Users,
  Building2,
  Code2,
  Palette,
  ChartNoAxesCombined,
  Megaphone,
  Menu,
  X,
  MoveUpRight,
  Sparkles,
  Clock3,
  Bookmark,
  Zap,
  CheckCircle2,
} from "lucide-react";

const jobs = [
  {
    company: "TechNova",
    role: "Frontend Developer",
    location: "Addis Ababa",
    type: "Full-time",
    salary: "Negotiable",
    category: "Technology",
    initials: "TN",
    color: "bg-blue-600",
    featured: true,
    posted: "2 days ago",
  },
  {
    company: "Digital Solutions",
    role: "UI/UX Designer",
    location: "Remote",
    type: "Remote",
    salary: "Competitive",
    category: "Design",
    initials: "DS",
    color: "bg-violet-600",
    featured: false,
    posted: "1 day ago",
  },
  {
    company: "Growth Partners",
    role: "Business Analyst",
    location: "Bahir Dar",
    type: "Full-time",
    salary: "Negotiable",
    category: "Business",
    initials: "GP",
    color: "bg-emerald-600",
    featured: false,
    posted: "3 days ago",
  },
];

const categories = [
  {
    name: "Technology",
    count: "120+ opportunities",
    icon: Code2,
    color: "bg-blue-50 text-blue-700",
  },
  {
    name: "Design",
    count: "85+ opportunities",
    icon: Palette,
    color: "bg-violet-50 text-violet-700",
  },
  {
    name: "Business",
    count: "95+ opportunities",
    icon: ChartNoAxesCombined,
    color: "bg-teal-50 text-teal-700",
  },
  {
    name: "Marketing",
    count: "60+ opportunities",
    icon: Megaphone,
    color: "bg-orange-50 text-orange-700",
  },
];

/* --------------------------------------------------
   NAVIGATION
-------------------------------------------------- */

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { label: "Home", href: "/", active: true },
    { label: "Find Jobs", href: "#jobs" },
    { label: "Categories", href: "#categories" },
    { label: "About Us", href: "#about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <nav className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        <a href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200/70">
            <BriefcaseBusiness size={21} />
          </div>

          <span className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-[23px]">
            Hire<span className="text-blue-600">Connect</span>
          </span>
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`relative py-2 text-sm font-semibold transition ${
                link.active
                  ? "text-blue-600"
                  : "text-slate-500 hover:text-blue-600"
              }`}
            >
              {link.label}

              {link.active && (
                <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-blue-600" />
              )}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href="/login"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            Log in
          </a>

          <a
            href="/register"
            className="group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-200/60 transition hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg"
          >
            Get started
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="mx-auto max-w-6xl space-y-1">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  link.active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </a>
            ))}

            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <a
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl border border-slate-200 py-3 text-center text-sm font-bold text-slate-700"
              >
                Log in
              </a>

              <a
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl bg-blue-600 py-3 text-center text-sm font-bold text-white"
              >
                Get started
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/* --------------------------------------------------
   HERO SECTION
-------------------------------------------------- */

function Hero({ onSearch }) {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    onSearch(keyword, location);
  };

  return (
    <section className="relative overflow-hidden bg-[#f7f9ff]">

      <div className="pointer-events-none absolute -right-40 -top-40 h-[450px] w-[450px] rounded-full bg-blue-200/30 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-[300px] w-[300px] rounded-full bg-violet-200/30 blur-[100px]" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-9 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:py-14">

        <div className="relative z-10 min-w-0">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-[10px] font-bold text-blue-700 shadow-sm sm:text-xs">
            <Sparkles size={15} />
            THE SMARTER WAY TO BUILD YOUR CAREER
          </div>

          <h1 className="max-w-xl text-[clamp(2.5rem,5.5vw,4.25rem)] font-extrabold leading-[1.08] tracking-[-2px] text-slate-950">
            Find work that
            <span className="block text-blue-600">moves you</span>
            <span className="block">forward.</span>
          </h1>

          <form
            onSubmit={handleSearch}
            className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_16px_45px_rgba(15,23,42,0.07)]"
          >
            <div className="grid gap-1 md:grid-cols-[1fr_1fr_auto]">

              <div className="flex min-w-0 items-center gap-3 px-3 py-3">
                <Search size={20} className="shrink-0 text-blue-600" />

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="job-keyword"
                    className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    Job title or keyword
                  </label>

                  <input
                    id="job-keyword"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="e.g. Developer"
                    className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="flex min-w-0 items-center gap-3 border-t border-slate-100 px-3 py-3 md:border-l md:border-t-0">
                <MapPin size={20} className="shrink-0 text-blue-600" />

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="job-location"
                    className="block text-[10px] font-bold uppercase tracking-wider text-slate-400"
                  >
                    Location
                  </label>

                  <input
                    id="job-location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or remote"
                    className="mt-1 w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Search jobs
                <ArrowRight size={17} />
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-bold text-slate-700">Popular:</span>

            {["Developer", "Designer", "Finance"].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setKeyword(term);
                  onSearch(term, location);
                }}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 transition hover:border-blue-200 hover:text-blue-600"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-blue-600" />
              Discover opportunities
            </span>

            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-blue-600" />
              Connect with employers
            </span>
          </div>
        </div>

        {/* Opportunity preview */}
        <div className="relative mx-auto w-full max-w-[470px] min-w-0 lg:max-w-none">
          <div className="relative rounded-[24px] border border-white bg-white p-4 shadow-[0_20px_60px_rgba(30,64,175,0.10)] sm:p-5 lg:p-6">

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Career discovery
                </p>

                <h3 className="mt-1.5 text-lg font-extrabold text-slate-900 sm:text-xl">
                  Opportunities for you
                </h3>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <BriefcaseBusiness size={22} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-blue-50/80 p-3.5">
              <div>
                <p className="text-xs font-semibold text-blue-600">
                  Discover your potential
                </p>

                <p className="mt-1 text-sm font-bold text-slate-900">
                  Your next chapter starts here.
                </p>
              </div>

              <div className="rounded-xl bg-white p-3 text-blue-600 shadow-sm">
                <Zap size={21} />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                Trending opportunities
              </h4>

              <a
                href="#jobs"
                className="text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Explore all
              </a>
            </div>

            <div className="mt-3 space-y-2.5">
              {jobs.map((job) => (
                <a
                  key={job.role}
                  href="#jobs"
                  className="group flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-200 hover:bg-blue-50/40"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white ${job.color}`}
                  >
                    {job.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-bold text-slate-900">
                      {job.role}
                    </h4>

                    <p className="mt-0.5 text-xs text-slate-500">
                      {job.company}
                    </p>
                  </div>

                  <MoveUpRight
                    size={18}
                    className="shrink-0 text-slate-400 transition group-hover:text-blue-600"
                  />
                </a>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-950 p-4 text-white">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Your next opportunity
                </p>

                <p className="mt-1 text-base font-extrabold">
                  Make your move.
                </p>
              </div>

              <div className="rounded-xl bg-blue-600 p-2.5">
                <ArrowRight size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------
   STATISTICS
-------------------------------------------------- */

function TrustBar() {
  const statistics = [
    { icon: BriefcaseBusiness, number: "1,200+", label: "Job opportunities" },
    { icon: Building2, number: "850+", label: "Registered companies" },
    { icon: Users, number: "5,000+", label: "Career seekers" },
  ];

  return (
    <section className="border-b border-slate-100 bg-white py-6 sm:py-7">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 sm:grid-cols-3 sm:gap-6 sm:px-6 lg:px-8">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-center gap-3"
            >
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Icon size={21} />
              </div>

              <div>
                <p className="text-xl font-extrabold tracking-tight text-slate-950">
                  {item.number}
                </p>

                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* --------------------------------------------------
   CATEGORIES
-------------------------------------------------- */

function Categories({ onCategorySelect }) {
  return (
    <section
      id="categories"
      className="scroll-mt-20 bg-[#f8faff] py-11 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[2px] text-blue-600">
              Explore possibilities
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Find your field.
              <span className="text-slate-400"> Find your future.</span>
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Explore opportunities across industries and discover positions
              that match your ambitions.
            </p>
          </div>

          <a
            href="#jobs"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:gap-3"
          >
            Browse opportunities
            <ArrowRight size={16} />
          </a>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                type="button"
                key={category.name}
                onClick={() => onCategorySelect(category.name)}
                className="group rounded-2xl border border-slate-100 bg-white p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50"
              >
                <div className={`inline-flex rounded-xl p-3 ${category.color}`}>
                  <Icon size={23} />
                </div>

                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  {category.name}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-400">
                  {category.count}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-600">
                    Explore category
                  </span>

                  <span className="rounded-full bg-slate-50 p-2 transition group-hover:bg-blue-600 group-hover:text-white">
                    <ArrowRight size={15} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------
   FEATURED JOBS
-------------------------------------------------- */

function FeaturedJobs({ filteredJobs, searchActive, onClearSearch }) {
  const [savedJobs, setSavedJobs] = useState([]);

  const toggleSaved = (role) => {
    setSavedJobs((current) =>
      current.includes(role)
        ? current.filter((item) => item !== role)
        : [...current, role]
    );
  };

  return (
    <section
      id="jobs"
      className="scroll-mt-20 bg-white py-11 sm:py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[2px] text-blue-600">
              Curated for you
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {searchActive ? "Search results" : "Featured opportunities"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {searchActive
                ? "Opportunities matching your search."
                : "Discover roles from companies looking for exceptional talent."}
            </p>
          </div>

          {searchActive ? (
            <button
              type="button"
              onClick={onClearSearch}
              className="text-sm font-bold text-blue-600 hover:text-blue-700"
            >
              Clear search
            </button>
          ) : (
            <a
              href="/jobs"
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-600"
            >
              View all jobs
              <ArrowRight size={16} />
            </a>
          )}
        </div>

        {filteredJobs.length > 0 ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {filteredJobs.map((job) => {
              const isSaved = savedJobs.includes(job.role);

              return (
                <article
                  key={job.role}
                  className="group rounded-2xl border border-slate-100 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-blue-100 hover:shadow-xl hover:shadow-blue-100/40"
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-extrabold text-white ${job.color}`}
                    >
                      {job.initials}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaved(job.role)}
                      aria-label={isSaved ? "Unsave job" : "Save job"}
                      aria-pressed={isSaved}
                      className={`rounded-xl border p-2.5 transition ${
                        isSaved
                          ? "border-blue-200 bg-blue-50 text-blue-600"
                          : "border-slate-100 text-slate-400 hover:border-blue-200 hover:text-blue-600"
                      }`}
                    >
                      <Bookmark
                        size={17}
                        fill={isSaved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="mt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400">
                        {job.company}
                      </span>

                      {job.featured && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600">
                          FEATURED
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-lg font-extrabold text-slate-950">
                      {job.role}
                    </h3>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {job.type}
                      </span>

                      <span className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {job.category}
                      </span>
                    </div>

                    <div className="mt-5 space-y-2.5 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <MapPin size={15} className="text-blue-600" />
                        {job.location}
                      </p>

                      <p className="flex items-center gap-2">
                        <Clock3 size={15} className="text-blue-600" />
                        Posted {job.posted}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Compensation
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-900">
                        {job.salary}
                      </p>
                    </div>

                    <a
                      href="/register"
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                    >
                      Apply now
                      <ArrowRight size={14} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-12 text-center">
            <Search className="mx-auto text-slate-300" size={30} />

            <h3 className="mt-3 text-base font-bold text-slate-800">
              No matching opportunities found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try another job title, category, or location.
            </p>

            <button
              type="button"
              onClick={onClearSearch}
              className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
            >
              View all opportunities
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* --------------------------------------------------
   CALL TO ACTION
-------------------------------------------------- */

function CTA() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-[#f8faff] px-4 py-11 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-blue-600 px-5 py-10 text-center sm:rounded-3xl sm:px-8 sm:py-12 md:px-16">

        <div className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border-[40px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full border-[40px] border-white/10" />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold text-blue-50">
            <Sparkles size={14} />
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl">
            Talent meets opportunity.
            <br className="hidden sm:block" />
            Great things happen.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue-100">
            Build your professional profile, discover exciting opportunities,
            and connect with employers who value your potential.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-blue-600 transition hover:bg-blue-50"
            >
              Create your account
              <ArrowRight size={16} className="ml-2" />
            </a>

            <a
              href="/register"
              className="rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Hire talent
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------
   FOOTER
-------------------------------------------------- */

function Footer() {
  return (
    <footer className="bg-[#101828] pt-10 text-white sm:pt-12">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 pb-8 sm:px-6 md:grid-cols-3 lg:px-8">

        <div>
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-blue-600 p-2.5">
              <BriefcaseBusiness size={20} />
            </div>

            <span className="text-xl font-extrabold">
              Hire<span className="text-blue-400">Connect</span>
            </span>
          </div>

          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            Connecting ambitious professionals with meaningful opportunities.
            Building a smarter future for recruitment.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold">Explore</h4>

          <div className="mt-4 space-y-3 text-sm text-slate-400">
            <a href="#jobs" className="block transition hover:text-white">
              Find Jobs
            </a>

            <a href="#categories" className="block transition hover:text-white">
              Categories
            </a>

            <a href="#about" className="block transition hover:text-white">
              About Us
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold">Get Started</h4>

          <div className="mt-4 space-y-3 text-sm text-slate-400">
            <a href="/register" className="block transition hover:text-white">
              Create Account
            </a>

            <a href="/login" className="block transition hover:text-white">
              Sign In
            </a>

            <a href="/register" className="block transition hover:text-white">
              For Employers
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} HireConnect. All rights reserved.</p>
          <p>Connecting people. Creating opportunities.</p>
        </div>
      </div>
    </footer>
  );
}

/* --------------------------------------------------
   MAIN HOME PAGE
-------------------------------------------------- */

export default function Home() {
  const [searchFilters, setSearchFilters] = useState({
    keyword: "",
    location: "",
    category: "",
  });

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const keyword = searchFilters.keyword.toLowerCase().trim();
      const location = searchFilters.location.toLowerCase().trim();

      const matchesKeyword =
        !keyword ||
        job.role.toLowerCase().includes(keyword) ||
        job.company.toLowerCase().includes(keyword) ||
        job.category.toLowerCase().includes(keyword);

      const matchesLocation =
        !location ||
        job.location.toLowerCase().includes(location);

      const matchesCategory =
        !searchFilters.category ||
        job.category === searchFilters.category;

      return matchesKeyword && matchesLocation && matchesCategory;
    });
  }, [searchFilters]);

  const handleSearch = (keyword, location) => {
    setSearchFilters({
      keyword,
      location,
      category: "",
    });

    document.getElementById("jobs")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleCategorySelect = (category) => {
    setSearchFilters({
      keyword: "",
      location: "",
      category,
    });

    document.getElementById("jobs")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const clearSearch = () => {
    setSearchFilters({
      keyword: "",
      location: "",
      category: "",
    });
  };

  const searchActive = Boolean(
    searchFilters.keyword ||
    searchFilters.location ||
    searchFilters.category
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-white">
      <Navbar />

      <main>
        <Hero onSearch={handleSearch} />

        <TrustBar />

        <Categories onCategorySelect={handleCategorySelect} />

        <FeaturedJobs
          filteredJobs={filteredJobs}
          searchActive={searchActive}
          onClearSearch={clearSearch}
        />

        <CTA />
      </main>

      <Footer />
    </div>
  );
}