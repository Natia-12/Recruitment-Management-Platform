import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../services/api";

const initialForm = {
  companyName: "",
  industry: "",
  companySize: "1-10",
  location: "",
  website: "",
  contactEmail: "",
  companyPhone: "",
  description: "",
};

const companySizes = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
];

const industries = [
  "Information Technology",
  "Software Development",
  "Banking and Finance",
  "Education",
  "Healthcare",
  "Manufacturing",
  "Construction",
  "Retail and E-commerce",
  "Telecommunications",
  "Transportation and Logistics",
  "Hospitality and Tourism",
  "Agriculture",
  "Consulting",
  "Other",
];

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={name === "companyName" ? 150 : undefined}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
      />
    </div>
  );
}

function EmployerProfile() {
  const [form, setForm] = useState(initialForm);
  const [verificationStatus, setVerificationStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileExists, setProfileExists] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/employers/profile/me");
      const profile = response.data?.profile;

      if (profile) {
        setProfileExists(true);

        setForm({
          companyName: profile.companyName || "",
          industry: profile.industry || "",
          companySize: profile.companySize || "1-10",
          location: profile.location || "",
          website: profile.website || "",
          contactEmail: profile.contactEmail || "",
          companyPhone: profile.companyPhone || "",
          description: profile.description || "",
        });

        setVerificationStatus(
          profile.verificationStatus || "pending"
        );
      } else {
        setProfileExists(false);
        setForm(initialForm);
        setVerificationStatus("pending");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your company profile."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadProfile();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        "/employers/profile/me",
        form
      );

      const savedProfile = response.data?.profile;

      if (savedProfile) {
        setProfileExists(true);
        setVerificationStatus(
          savedProfile.verificationStatus || "pending"
        );
      }

      setSuccess(
        response.data?.message ||
          "Company profile saved successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your company profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const statusStyles = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F9FC]">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading company profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Building2 size={21} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                HireConnect
              </h1>
              <p className="text-xs text-slate-500">
                Employer workspace
              </p>
            </div>
          </div>

          <Link
            to="/employer/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:px-4"
          >
            <ArrowLeft size={16} />
            <span>Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* PAGE INTRO */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
            <Building2 size={14} />
            COMPANY MANAGEMENT
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Company Profile
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Tell candidates about your organization. A complete
            company profile helps build trust and makes your job
            opportunities more attractive.
          </p>
        </div>

        {/* VERIFICATION STATUS */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ShieldCheck size={23} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Company verification
                </h3>

                <p className="mt-1 text-sm leading-5 text-slate-500">
                  Your verification status is managed by the
                  HireConnect administration team.
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold capitalize ${
                statusStyles[verificationStatus] ||
                statusStyles.pending
              }`}
            >
              {verificationStatus === "verified" ? (
                <CheckCircle2 size={15} />
              ) : (
                <CircleAlert size={15} />
              )}

              {verificationStatus}
            </span>
          </div>
        </div>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <CircleAlert className="mt-0.5 shrink-0" size={18} />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
            <p>{success}</p>
          </div>
        )}

        {/* PROFILE FORM */}
        <form onSubmit={handleSubmit}>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* COMPANY INFORMATION */}
            <div className="border-b border-slate-100 p-5 sm:p-7">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  Basic information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Introduce your company to potential candidates.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label="Company name"
                  name="companyName"
                  value={form.companyName}
                  onChange={handleChange}
                  placeholder="e.g. EthioTech Solutions"
                  required
                />

                <div>
                  <label
                    htmlFor="industry"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Industry <span className="text-red-500">*</span>
                  </label>

                  <select
                    id="industry"
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="">Select industry</option>

                    {industries.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="companySize"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Company size
                  </label>

                  <select
                    id="companySize"
                    name="companySize"
                    value={form.companySize}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                  >
                    {companySizes.map((size) => (
                      <option key={size} value={size}>
                        {size} employees
                      </option>
                    ))}
                  </select>
                </div>

                <FormField
                  label="Company location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Addis Ababa, Ethiopia"
                  required
                />
              </div>
            </div>

            {/* CONTACT INFORMATION */}
            <div className="border-b border-slate-100 p-5 sm:p-7">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  Contact information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Give candidates a way to learn more about your
                  organization.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <FormField
                  label="Company email"
                  name="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  onChange={handleChange}
                  placeholder="careers@company.com"
                />

                <FormField
                  label="Company phone"
                  name="companyPhone"
                  type="tel"
                  value={form.companyPhone}
                  onChange={handleChange}
                  placeholder="+251 9XX XXX XXX"
                />

                <div className="sm:col-span-2">
                  <FormField
                    label="Company website"
                    name="website"
                    type="url"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://www.yourcompany.com"
                  />
                </div>
              </div>
            </div>

            {/* COMPANY DESCRIPTION */}
            <div className="p-5 sm:p-7">
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-900">
                  About your company
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Describe your organization, its mission, and
                  what makes it a great place to work.
                </p>
              </div>

              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Company description
              </label>

              <textarea
                id="description"
                name="description"
                rows={6}
                maxLength={3000}
                value={form.description}
                onChange={handleChange}
                placeholder="Tell candidates about your company, its mission, values, culture, and the opportunities you offer..."
                className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />

              <div className="mt-2 flex justify-end">
                <span className="text-xs text-slate-400">
                  {form.description.length}/3000 characters
                </span>
              </div>
            </div>

            {/* SAVE ACTIONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p className="text-xs text-slate-500">
                <span className="text-red-500">*</span> Required
                fields
              </p>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    {profileExists
                      ? "Save changes"
                      : "Create company profile"}
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* INFORMATION CARD */}
        <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-blue-600">
              <Globe size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Build candidate confidence
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-600">
                Keep your company details accurate and up to date.
                A complete profile helps candidates understand
                your organization before applying for a position.
              </p>

              {form.website && (
                <a
                  href={form.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800"
                >
                  Visit company website
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MapPin size={13} />
            Company information
          </span>

          <span>•</span>

          <span>HireConnect Employer Workspace</span>
        </div>
      </main>
    </div>
  );
}

export default EmployerProfile;