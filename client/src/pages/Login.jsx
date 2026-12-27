import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const user = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      if (user.role === "candidate") {
        navigate("/candidate/dashboard", { replace: true });
      } else if (user.role === "employer") {
        navigate("/employer/dashboard", { replace: true });
      } else if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        setError("Your account has an unrecognized role.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left section */}
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-indigo-400/20" />

          <Link to="/" className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-blue-700">
              <BriefcaseBusiness size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold">
                HireConnect
              </h1>
              <p className="text-xs font-medium text-blue-100">
                Career & Recruitment Platform
              </p>
            </div>
          </Link>

          <div className="relative z-10 max-w-lg">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold">
              <Sparkles size={15} />
              Your next opportunity starts here
            </div>

            <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
              Connect your talent with the right opportunity.
            </h2>

            <p className="mt-6 text-base leading-8 text-blue-100">
              Build your professional profile, discover opportunities,
              and connect with employers through one unified platform.
            </p>

            <div className="mt-10 space-y-5">

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <Users size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Professional networking</h3>
                  <p className="text-sm text-blue-100">
                    Connect with employers and candidates.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/10 p-3">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 className="font-bold">Secure accounts</h3>
                  <p className="text-sm text-blue-100">
                    Protected access for every user role.
                  </p>
                </div>
              </div>

            </div>
          </div>

          <p className="relative z-10 text-xs text-blue-100">
            © {new Date().getFullYear()} HireConnect. All rights reserved.
          </p>
        </section>

        {/* Right section */}
        <section className="flex items-center justify-center px-5 py-12 sm:px-10">

          <div className="w-full max-w-md">

            <Link
              to="/"
              className="mb-12 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600 lg:hidden"
            >
              <BriefcaseBusiness size={20} />
              HireConnect
            </Link>

            <div className="mb-9">

              <div className="mb-6 inline-flex rounded-2xl bg-blue-50 p-4 text-blue-600">
                <LockKeyhole size={27} />
              </div>

              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Welcome back
              </p>

              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your credentials to access your HireConnect workspace.
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
              >
                {error}
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleSubmit} className="space-y-6">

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
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-bold text-slate-700"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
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
                    Signing you in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight size={19} />
                  </>
                )}
              </button>

            </form>

            {/* Registration link */}
            <div className="mt-9 border-t border-slate-100 pt-7 text-center">
              <p className="text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-blue-600 transition hover:text-blue-800"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <p className="mt-10 text-center text-xs leading-6 text-slate-400">
              By signing in, you agree to use HireConnect responsibly
              and maintain the security of your account.
            </p>

          </div>
        </section>

      </div>
    </div>
  );
};

export default Login;