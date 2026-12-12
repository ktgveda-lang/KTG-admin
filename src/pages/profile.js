import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { KeyRound, Mail, Phone, ShieldCheck, UserCheck } from "lucide-react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser } from "@/redux/slices/userSlice";
import { Api } from "@/services/service";

function formatDateTime(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminProfile({ toaster, loader }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const storeUser = useAppSelector((state) => state.user?.user);

  const [profile, setProfile] = useState(storeUser || null);
  const [loading, setLoading] = useState(true);

  const [fullname, setFullname] = useState(storeUser?.fullname || "");
  const [phone, setPhone] = useState(storeUser?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [savingPw, setSavingPw] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await Api("get", "auth/profile", null, router);
      const data = res?.data?.data ?? res?.data ?? null;
      if (data) {
        setProfile(data);
        setFullname(data.fullname || "");
        setPhone(data.phone || "");
        dispatch(setUser(data));
        if (typeof window !== "undefined") {
          localStorage.setItem("userDetail", JSON.stringify(data));
        }
      }
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load admin profile" });
    } finally {
      setLoading(false);
    }
  }, [dispatch, router, toaster]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!fullname || fullname.trim().length < 2) {
      toaster?.({ type: "error", message: "Full name must be at least 2 characters" });
      return;
    }
    setSavingProfile(true);
    loader?.(true);
    try {
      const res = await Api(
        "put",
        "auth/profile",
        {
          fullname: fullname.trim(),
          ...(phone.trim() ? { phone: phone.trim() } : {}),
        },
        router,
      );
      const updated = res?.data?.data ?? res?.data ?? null;
      if (updated) {
        setProfile(updated);
        dispatch(setUser(updated));
        if (typeof window !== "undefined") {
          localStorage.setItem("userDetail", JSON.stringify(updated));
        }
      }
      toaster?.({ type: "success", message: res?.message || "Profile updated successfully" });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update profile" });
    } finally {
      setSavingProfile(false);
      loader?.(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      toaster?.({ type: "error", message: "Current and new password are required" });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toaster?.({ type: "error", message: "New passwords do not match" });
      return;
    }
    setSavingPw(true);
    loader?.(true);
    try {
      const res = await Api(
        "put",
        "auth/password",
        {
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        },
        router,
      );
      toaster?.({ type: "success", message: res?.message || "Password updated successfully" });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update password" });
    } finally {
      setSavingPw(false);
      loader?.(false);
    }
  };

  const displayUser = profile || storeUser || {};
  const initials = (displayUser.fullname || "KV")
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Admin", href: "/" }, { label: "Admin Profile" }]} />
          <div className="mt-2 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#174D32] text-base font-bold text-white">
              {initials || "KV"}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-[#174D32]">
                  {displayUser.fullname || "KTG Veda Admin"}
                </h1>
                <StatusBadge status={displayUser.status || "active"} />
                <span className="rounded-full bg-[#E9F1E5] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#174D32]">
                  {displayUser.role || "admin"}
                </span>
              </div>
              <p className="text-xs text-[#4A5D52] mt-0.5">
                {displayUser.email || "—"} {displayUser._id ? `• ID: ${displayUser._id}` : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Account Overview */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-[#E2E8E1] pb-3.5">
            <h2 className="text-base font-semibold text-[#174D32]">Account Overview</h2>
            {loading && <span className="text-xs text-[#4A5D52]">Refreshing...</span>}
          </div>

          <dl className="divide-y divide-[#E2E8E1] text-sm">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-[#4A5D52]">
                <UserCheck className="h-4 w-4 text-[#397A50]" />
                <span>Full Name</span>
              </dt>
              <dd className="font-medium text-[#15241C] text-right">
                {displayUser.fullname || "—"}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-[#4A5D52]">
                <Mail className="h-4 w-4 text-[#397A50]" />
                <span>Email Address</span>
              </dt>
              <dd className="font-medium text-[#15241C] text-right break-all">
                {displayUser.email || "—"}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-[#4A5D52]">
                <Phone className="h-4 w-4 text-[#397A50]" />
                <span>Mobile Number</span>
              </dt>
              <dd className="font-medium text-[#15241C] text-right">
                {displayUser.phone || "Not set"}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-[#4A5D52]">
                <ShieldCheck className="h-4 w-4 text-[#397A50]" />
                <span>Email Verified</span>
              </dt>
              <dd className="font-semibold text-[#174D32]">
                {displayUser.isEmailVerified ? "Verified" : "Pending"}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#4A5D52]">Member Since</dt>
              <dd className="font-medium text-[#15241C] text-right">
                {formatDateTime(displayUser.createdAt)}
              </dd>
            </div>

            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-[#4A5D52]">Last Login</dt>
              <dd className="font-medium text-[#15241C] text-right">
                {formatDateTime(displayUser.lastLoginAt)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Edit Profile & Password Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Update Profile Details */}
          <form
            onSubmit={handleProfileSave}
            className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
          >
            <div className="border-b border-[#E2E8E1] pb-3.5">
              <h2 className="text-base font-semibold text-[#174D32]">Edit Profile Details</h2>
              <p className="text-xs text-[#4A5D52] mt-0.5">
                Update your display name and contact phone number for this admin account.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="KTG Veda Admin"
                  className="w-full rounded-xl border border-[#DCE5D8] bg-[#F8F5E9]/40 px-3.5 py-2.5 text-sm text-[#15241C] outline-none focus:border-[#397A50] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#DCE5D8] bg-[#F8F5E9]/40 px-3.5 py-2.5 text-sm text-[#15241C] outline-none focus:border-[#397A50] focus:bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-xl bg-[#174D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#113B26] transition disabled:opacity-50 cursor-pointer"
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>

          {/* Change Password */}
          <form
            onSubmit={handlePasswordSave}
            className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E2E8E1] pb-3.5">
              <KeyRound className="h-4 w-4 text-[#397A50]" />
              <div>
                <h2 className="text-base font-semibold text-[#174D32]">Security &amp; Password</h2>
                <p className="text-xs text-[#4A5D52]">
                  Update your password regularly to keep operations secure.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { key: "currentPassword", label: "Current Password", showKey: "current" },
                { key: "newPassword", label: "New Password", showKey: "next" },
                { key: "confirmPassword", label: "Confirm Password", showKey: "confirm" },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5D52] mb-1.5">
                    {field.label}
                  </label>
                  <div className="relative">
                    <input
                      type={showPw[field.showKey] ? "text" : "password"}
                      value={pwForm[field.key]}
                      onChange={(e) =>
                        setPwForm((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-[#DCE5D8] bg-[#F8F5E9]/40 px-3.5 py-2.5 pr-9 text-sm text-[#15241C] outline-none focus:border-[#397A50] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPw((prev) => ({
                          ...prev,
                          [field.showKey]: !prev[field.showKey],
                        }))
                      }
                      aria-label="Toggle password visibility"
                      className="absolute inset-y-0 right-2.5 flex items-center text-[#4A5D52] hover:text-[#174D32] cursor-pointer"
                    >
                      {showPw[field.showKey] ? (
                        <IoEyeOffOutline size={16} />
                      ) : (
                        <IoEyeOutline size={16} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={savingPw}
                className="rounded-xl border border-[#174D32] bg-white px-5 py-2.5 text-sm font-semibold text-[#174D32] hover:bg-[#E9F1E5] transition disabled:opacity-50 cursor-pointer"
              >
                {savingPw ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default isAuth(AdminProfile);
