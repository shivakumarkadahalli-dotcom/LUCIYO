import { useState } from "react";
import { Camera, CheckCircle2, Eye, EyeOff, ImagePlus, KeyRound, Loader2, Save, UserCog } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import {
  changePassword,
  updateAccountDetails,
  updateAvatar,
  updateCoverImage,
} from "../services/auth.service";
import { getErrorMessage } from "../utils/formatters";
import { validateEmail, validateImageFile, validatePassword } from "../utils/validators";
import ErrorMessage from "../components/common/ErrorMessage";

export default function Profile() {
  const { user, setUser } = useAuth();

  // Account details
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState("");
  const [accountErr, setAccountErr] = useState("");

  // Media uploads
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [mediaMsg, setMediaMsg] = useState("");
  const [mediaErr, setMediaErr] = useState("");

  // Change password
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 5);
    if (err) {
      setMediaErr(err);
      return;
    }
    setMediaErr("");
    setMediaMsg("");
    setUploadingAvatar(true);
    try {
      const res = await updateAvatar(file);
      if (res?.data) setUser(res.data);
      setMediaMsg("Profile avatar updated successfully.");
    } catch (error) {
      setMediaErr(getErrorMessage(error, "Failed to update avatar."));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImageFile(file, 8);
    if (err) {
      setMediaErr(err);
      return;
    }
    setMediaErr("");
    setMediaMsg("");
    setUploadingCover(true);
    try {
      const res = await updateCoverImage(file);
      if (res?.data) setUser(res.data);
      setMediaMsg("Cover banner updated successfully.");
    } catch (error) {
      setMediaErr(getErrorMessage(error, "Failed to update cover image."));
    } finally {
      setUploadingCover(false);
    }
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    setAccountErr("");
    setAccountMsg("");

    if (!fullName.trim()) {
      setAccountErr("Full name is required.");
      return;
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      setAccountErr(emailErr);
      return;
    }

    setSavingAccount(true);
    try {
      const res = await updateAccountDetails({
        fullName: fullName.trim(),
        email: email.trim(),
      });
      if (res?.data) setUser(res.data);
      setAccountMsg("Account details updated successfully.");
    } catch (error) {
      setAccountErr(getErrorMessage(error, "Failed to update account details."));
    } finally {
      setSavingAccount(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwdErr("");
    setPwdMsg("");

    if (!oldPassword) {
      setPwdErr("Current password is required.");
      return;
    }
    const newErr = validatePassword(newPassword);
    if (newErr) {
      setPwdErr(newErr);
      return;
    }

    setSavingPwd(true);
    try {
      await changePassword({ oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      setPwdMsg("Password changed successfully.");
    } catch (error) {
      setPwdErr(getErrorMessage(error, "Failed to change password."));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#8B5CF6]">
          <UserCog className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Profile &amp; Settings</h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage your channel branding, account details, and security
          </p>
        </div>
      </div>

      {/* Branding: Cover + Avatar */}
      <section className="overflow-hidden rounded-2xl border border-[#292934] bg-[#14141B]">
        <div className="relative h-40 w-full bg-gradient-to-r from-[#191923] via-[#8B5CF6]/20 to-[#191923] sm:h-48">
          {user?.coverImage && (
            <img
              src={user.coverImage}
              alt="Channel cover"
              className="h-full w-full object-cover"
            />
          )}
          <label
            htmlFor="profile-cover-input"
            className="absolute bottom-3 right-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#292934] bg-black/75 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:border-[#8B5CF6]"
          >
            {uploadingCover ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 text-[#8B5CF6]" aria-hidden="true" />
            )}
            Update Cover
            <input
              id="profile-cover-input"
              type="file"
              accept="image/*"
              disabled={uploadingCover}
              onChange={handleCoverUpload}
              className="sr-only"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-5 px-6 py-5">
          <div className="relative -mt-12">
            <img
              src={user?.avatar}
              alt={user?.fullName || user?.username}
              className="h-24 w-24 rounded-full border-4 border-[#14141B] object-cover bg-[#191923]"
            />
            <label
              htmlFor="profile-avatar-input"
              aria-label="Update avatar"
              className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#292934] bg-[#8B5CF6] text-white shadow-lg transition hover:bg-[#7C3AED]"
            >
              {uploadingAvatar ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Camera className="h-4 w-4" aria-hidden="true" />
              )}
              <input
                id="profile-avatar-input"
                type="file"
                accept="image/*"
                disabled={uploadingAvatar}
                onChange={handleAvatarUpload}
                className="sr-only"
              />
            </label>
          </div>
          <div>
            <p className="text-lg font-bold text-white">{user?.fullName}</p>
            <p className="text-sm text-[#A1A1AA]">@{user?.username}</p>
          </div>
        </div>

        {(mediaErr || mediaMsg) && (
          <div className="px-6 pb-5">
            <ErrorMessage message={mediaErr} />
            {mediaMsg && (
              <p className="flex items-center gap-2 text-sm text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {mediaMsg}
              </p>
            )}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Account Details Form */}
        <section className="rounded-2xl border border-[#292934] bg-[#14141B] p-6">
          <h2 className="text-lg font-semibold text-white">Account Details</h2>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Update your display name and email address
          </p>

          <form onSubmit={handleAccountSubmit} className="mt-5 space-y-4" noValidate>
            <ErrorMessage message={accountErr} />
            {accountMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {accountMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="profile-fullname"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingAccount}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
            >
              {savingAccount ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              Save Details
            </button>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="rounded-2xl border border-[#292934] bg-[#14141B] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Change Password</h2>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Keep your LUCIYO account secure
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((v) => !v)}
              aria-label={showPasswords ? "Hide passwords" : "Show passwords"}
              className="rounded-lg p-2 text-[#A1A1AA] hover:bg-[#191923] hover:text-white cursor-pointer"
            >
              {showPasswords ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4" noValidate>
            <ErrorMessage message={pwdErr} />
            {pwdMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                {pwdMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="profile-old-pwd"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                Current Password
              </label>
              <input
                id="profile-old-pwd"
                type={showPasswords ? "text" : "password"}
                required
                autoComplete="current-password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-new-pwd"
                className="mb-1.5 block text-sm font-medium text-white"
              >
                New Password
              </label>
              <input
                id="profile-new-pwd"
                type={showPasswords ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#292934] bg-[#191923] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingPwd}
              className="inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:opacity-60 cursor-pointer"
            >
              {savingPwd ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              )}
              Update Password
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
