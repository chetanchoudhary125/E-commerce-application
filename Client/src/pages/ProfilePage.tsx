import { useState, type SubmitEvent } from "react";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { authService } from "../services/authService";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

export function ProfilePage() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.name ?? "");
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  async function handleProfileSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMsg(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setProfileMsg({ type: "err", text: "Name must be at least 2 characters." });
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile(trimmed);
      setProfileMsg({ type: "ok", text: "Profile updated." });
    } catch (err) {
      setProfileMsg({ type: "err", text: getApiErrorMessage(err) });
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 8) {
      setPasswordMsg({ type: "err", text: "New password must be at least 8 characters." });
      return;
    }

    setIsSavingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg({ type: "ok", text: "Password changed successfully." });
    } catch (err) {
      setPasswordMsg({ type: "err", text: getApiErrorMessage(err) });
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950">Account Settings</h1>
        <p className="mt-1 text-sm text-neutral-500">Manage your profile and security details.</p>
      </div>

      <form
        onSubmit={handleProfileSubmit}
        className="space-y-5 rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-neutral-950">Profile Details</h2>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
            {user?.role}
          </span>
        </div>

        {profileMsg && (
          <p
            role="alert"
            className={`rounded-xl p-3 text-sm ${
              profileMsg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
            }`}
          >
            {profileMsg.text}
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Email</label>
          <input
            type="email"
            disabled
            value={user?.email ?? ""}
            className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-500"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Full name</label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
          />
        </div>

        <button
          type="submit"
          disabled={isSavingProfile}
          className="cursor-pointer rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {isSavingProfile ? "Saving..." : "Save changes"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-5 rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8"
      >
        <h2 className="text-lg font-bold text-neutral-950">Change Password</h2>

        {passwordMsg && (
          <p
            role="alert"
            className={`rounded-xl p-3 text-sm ${
              passwordMsg.type === "ok"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {passwordMsg.text}
          </p>
        )}

        <PasswordInput
          label="Current password"
          name="currentPassword"
          value={currentPassword}
          onChange={setCurrentPassword}
          autoComplete="current-password"
        />

        <PasswordInput
          label="New password"
          name="newPassword"
          value={newPassword}
          onChange={setNewPassword}
          autoComplete="new-password"
          minLength={8}
          hint="Must be at least 8 characters."
        />

        <button
          type="submit"
          disabled={isSavingPassword}
          className="cursor-pointer rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {isSavingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
