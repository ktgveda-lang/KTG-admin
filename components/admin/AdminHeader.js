import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, User } from "lucide-react";
import { useAppSelector } from "@/redux/hooks";
import { Api } from "@/services/service";

export default function AdminHeader({ onMenuClick, onLogoutClick }) {
  const user = useAppSelector((state) => state.user?.user);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    Api("get", "notifications?limit=5")
      .then((res) => {
        if (!active) return;
        const list = res?.data?.notifications || res?.data || [];
        if (Array.isArray(list)) {
          setNotifications(list);
          setUnreadCount(list.filter((n) => !n.isRead).length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const initials = String(user?.fullname || "Admin")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8E1] bg-white/95 backdrop-blur-sm px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#174D32] hover:bg-[#E9F1E5] lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs font-medium text-[#4A5D52]">
            KTG Veda &bull; Ayurvedic Wellness Operations
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notification Panel */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8E1] bg-[#F7F9F7] text-[#15241C] hover:bg-[#E9F1E5] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#174D32] px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-[#E2E8E1] bg-white p-3 shadow-lg">
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-[#4A5D52] border-b border-[#E2E8E1]">
                Notifications
              </p>
              <div className="mt-2 max-h-60 overflow-y-auto space-y-1">
                {notifications.length === 0 ? (
                  <p className="px-2 py-4 text-center text-xs text-[#4A5D52]">
                    No new notifications
                  </p>
                ) : (
                  notifications.map((n, i) => (
                    <div
                      key={n._id || i}
                      className="rounded-xl px-2.5 py-2 text-xs hover:bg-[#F7F9F7]"
                    >
                      <p className="font-medium text-[#15241C]">{n.title || n.message}</p>
                      {n.createdAt && (
                        <p className="mt-0.5 text-[11px] text-[#4A5D52]">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-[#E2E8E1] bg-[#F7F9F7] py-1.5 pl-1.5 pr-3 hover:bg-[#E9F1E5]/60 cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#174D32] text-xs font-bold text-white">
              {initials}
            </span>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#15241C]">
                {user?.fullname || "Admin"}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[#397A50]">
                {user?.role || "admin"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#4A5D52]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#E2E8E1] bg-white p-1.5 shadow-lg">
              <Link
                href="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-[#15241C] hover:bg-[#F7F9F7]"
              >
                <User className="h-4 w-4 text-[#4A5D52]" />
                Admin Profile
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogoutClick();
                }}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
