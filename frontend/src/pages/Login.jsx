import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const registeredMessage = location.state?.message || "";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter your email or username and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ identifier, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to sign in. Check your credentials."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0B0F] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#292934] bg-[#14141B] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/" className="mb-3 flex items-center gap-2.5">
            <img src="/logo.svg" alt="LUCIYO logo" className="h-10 w-10 rounded-xl" />
            <span className="text-2xl font-bold tracking-wider text-white">LUCIYO</span>
          </Link>
          <h1 className="text-xl font-semibold text-white">Sign in to your account</h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Stream videos, subscribe to creators, and manage your studio
          </p>
        </div>

        {registeredMessage && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
          >
            {registeredMessage}
          </div>
        )}

        <ErrorMessage message={error} title="Sign in failed" className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-identifier"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Email or Username
            </label>
            <input
              id="login-identifier"
              type="text"
              required
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="name@example.com or username"
              className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#292934] bg-[#191923] py-2.5 pl-4 pr-11 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A1A1AA]">
          New to LUCIYO?{" "}
          <Link to="/register" className="font-semibold text-[#8B5CF6] hover:text-[#7C3AED]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
