import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { logoutUser } from "@/redux/slices/userSlice";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import ConfirmationModal from "@/components/ui/ConfirmationModal";

const AUTH_FREE = ["/login", "/admin/login", "/forgot-password"];

export default function Layout({ children, open, setOpen }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const [collapsed, setCollapsed] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ktg_admin_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {}
  }, []);

  const handleToggleCollapse = (next) => {
    setCollapsed(next);
    try {
      localStorage.setItem("ktg_admin_sidebar_collapsed", String(next));
    } catch {}
  };

  if (AUTH_FREE.includes(router.pathname)) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userDetail");
    dispatch(logoutUser());
    setConfirmLogout(false);
    router.replace("/login");
  };

  return (
    <div className="min-h-screen flex bg-[#F7F9F7] text-[#15241C]">
      <AdminSidebar
        open={open}
        setOpen={setOpen}
        collapsed={collapsed}
        setCollapsed={handleToggleCollapse}
        onLogoutClick={() => setConfirmLogout(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          onMenuClick={() => setOpen(true)}
          onLogoutClick={() => setConfirmLogout(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <ConfirmationModal
        open={confirmLogout}
        title="Sign out of KTG Veda Admin?"
        description="You will need to sign in again to access the admin console."
        confirmLabel="Sign Out"
        onConfirm={handleLogout}
        onClose={() => setConfirmLogout(false)}
      />
    </div>
  );
}
