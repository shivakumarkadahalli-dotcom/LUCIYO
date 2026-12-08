import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Camera, Eye, EyeOff, ImagePlus, Loader2, UserPlus } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/formatters";
import {
  validateEmail,
  validateImageFile,
  validatePassword,
  validateUsername,
} from "../utils/validators";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [avatarPreview, coverPreview]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 5);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 8);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }
    const usernameErr = validateUsername(form.username);
    if (usernameErr) {
      setError(usernameErr);
      return;
    }
    const emailErr = validateEmail(form.email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const passwordErr = validatePassword(form.password);
    if (passwordErr) {
      setError(passwordErr);
      return;
    }
    if (!avatarFile) {
      setError("A profile avatar image is required.");
      return;
    }

    const formData = new FormData();
    formData.append("fullName", form.fullName.trim());
    formData.append("username", form.username.trim().toLowerCase());
    formData.append("email", form.email.trim());
    formData.append("password", form.password);
    formData.append("avatar", avatarFile);
    if (coverFile) {
      formData.append("coverImage", coverFile);
    }

    setSubmitting(true);
    try {
      await register(formData);
      navigate("/login", {
        replace: true,
        state: { message: "Account created successfully! Please sign in." },
      });
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0B0F] px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-[#292934] bg-[#14141B] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/" className="mb-3 flex items-center gap-2.5">
            <img src="/logo.svg" alt="LUCIYO logo" className="h-10 w-10 rounded-xl" />
            <span className="text-2xl font-bold tracking-wider text-white">LUCIYO</span>
          </Link>
          <h1 className="text-xl font-semibold text-white">Create your LUCIYO account</h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Upload videos, build playlists, and connect with your audience
          </p>
        </div>

        <ErrorMessage message={error} title="Registration error" className="mb-4" />

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Optional Cover + Required Avatar Preview */}
          <div className="relative overflow-hidden rounded-xl border border-[#292934] bg-[#191923]">
            <label
              htmlFor="register-cover"
              className="flex h-28 w-full cursor-pointer items-center justify-center overflow-hidden bg-[#191923] transition hover:bg-[#222230]"
            >
              {coverPreview ? (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
                  <ImagePlus className="h-4 w-4 text-[#8B5CF6]" aria-hidden="true" />
                  Add Cover Banner (optional)
                </span>
              )}
              <input
                id="register-cover"
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="sr-only"
              />
            </label>

            <div className="flex items-center gap-4 border-t border-[#292934] px-4 py-3">
              <label
                htmlFor="register-avatar"
                className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#8B5CF6]/60 bg-[#0B0B0F] transition hover:border-[#8B5CF6]"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="h-5 w-5 text-[#8B5CF6]" aria-hidden="true" />
                )}
                <input
                  id="register-avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
              </label>
              <div>
                <p className="text-sm font-medium text-white">
                  Profile Avatar <span className="text-red-400">*</span>
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  {avatarFile ? avatarFile.name : "Click the circle to choose an avatar image (max 5MB)"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="register-fullname"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Full Name <span className="text-red-400">*</span>
              </label>
              <input
                id="register-fullname"
                name="fullName"
                type="text"
                required
                autoComplete="name"
                value={form.fullName}
                onChange={handleFieldChange}
                placeholder="Alex Rivera"
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="register-username"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Username <span className="text-red-400">*</span>
              </label>
              <input
                id="register-username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={form.username}
                onChange={handleFieldChange}
                placeholder="alexrivera"
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleFieldChange}
              placeholder="alex@example.com"
              className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white placeholder-[#A1A1AA] focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-white"
            >
              Password <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={handleFieldChange}
                placeholder="At least 6 characters"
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
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Create Account
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A1A1AA]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#8B5CF6] hover:text-[#7C3AED]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
