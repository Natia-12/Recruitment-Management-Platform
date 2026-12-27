import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  UserRound,
  Building2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "candidate",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (formData.fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const user = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
      });

      if (user.role === "candidate") {
        navigate("/candidate/dashboard", { replace: true });
      } else if (user.role === "employer") {
        navigate("/employer/dashboard", { replace: true });
      } else {
        setError("Your account role could not be recognized.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">

      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left promotional section */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-blue-700 to-blue-500 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/10" />

          <Link to="/" className="relative z-10 flex items-center gap-3">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-700">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold">
                HireConnect
              </h1>

              <p className="text-xs text-blue-100">
                Career & Recruitment Platform
              </p>
            </div>

          </Link>

          <div className="relative z-10 max-w-lg">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
              <CheckCircle2 size={16} />
              Start building your future
            </div>

            <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
              Your professional journey deserves the right connection.
            </h2>

            <p className="mt-6 text-base leading-8 text-blue-100">
              Join a platform designed to bring talented professionals
              and forward-thinking employers together.
            </p>

            <div className="mt-10 space-y-5">

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <UserRound size={23} />
                </div>

                <div>
                  <h3 className="font-bold">
                    For candidates
                  </h3>

                  <p className="text-sm text-blue-100">
                    Showcase your skills and professional experience.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <Building2 size={23} />
                </div>

                <div>
                  <h3 className="font-bold">
                    For employers
                  </h3>

                  <p className="text-sm text-blue-100">
                    Connect with qualified professionals.
                  </p>
                </div>
              </div>

            </div>

          </div>

          <p className="relative z-10 text-xs text-blue-100">
            © {new Date().getFullYear()} HireConnect. All rights reserved.
          </p>

        </section>

        {/* Registration form */}
        <section className="flex items-center justify-center px-5 py-12 sm:px-10">

          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600 lg:hidden"
            >
              <BriefcaseBusiness size={21} />
              HireConnect
            </Link>

            <div className="mb-8">

              <div className="mb-5 inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600">
                <UserRound size={27} />
              </div>

              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Create your account
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
                Join HireConnect
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Create your account and get started with your professional journey.
              </p>

            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Account type */}
              <div>

                <label className="mb-3 block text-sm font-bold text-slate-700">
                  I want to join as
                </label>

                <div className="grid grid-cols-2 gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((previous) => ({
                        ...previous,
                        role: "candidate",
                      }))
                    }
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                      formData.role === "candidate"
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/10"
                        : "border-slate-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <UserRound
                      size={21}
                      className={
                        formData.role === "candidate"
                          ? "text-blue-600"
                          : "text-slate-400"
                      }
                    />

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Candidate
                      </p>

                      <p className="text-xs text-slate-400">
                        Find opportunities
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((previous) => ({
                        ...previous,
                        role: "employer",
                      }))
                    }
                    className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                      formData.role === "employer"
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/10"
                        : "border-slate-200 bg-white hover:border-blue-300"
                    }`}
                  >
                    <Building2
                      size={21}
                      className={
                        formData.role === "employer"
                          ? "text-blue-600"
                          : "text-slate-400"
                      }
                    />

                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        Employer
                      </p>

                      <p className="text-xs text-slate-400">
                        Hire talent
                      </p>
                    </div>
                  </button>

                </div>
              </div>

              {/* Full name */}
              <div>

                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Full name
                </label>

                <div className="relative">

                  <User
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    minLength={2}
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                </div>
              </div>

              {/* Email */}
              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">

                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                </div>
              </div>

              {/* Password */}
              <div>

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>

                </div>
              </div>

              {/* Confirm password */}
              <div>

                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Confirm password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600"
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            <div className="mt-7 border-t border-slate-100 pt-6 text-center">

              <p className="text-sm text-slate-500">
                Already have an account?{" "}

                <Link
                  to="/login"
                  className="font-bold text-blue-600 hover:text-blue-800"
                >
                  Sign in
                </Link>
              </p>

            </div>

            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={16} />
              Your account is protected with secure authentication.
            </div>

          </div>

        </section>

      </div>

    </div>
  );
};

export default Register;