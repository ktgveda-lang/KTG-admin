import Link from "next/link";
import { useRouter } from "next/router";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ContactRound,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Star,
  User,
  Users,
  X,
} from "lucide-react";

export const ADMIN_NAV_GROUPS = [
  {
    label: "Menu",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/customers", label: "Customers", icon: Users },
      { href: "/leads", label: "Lead Management", icon: ContactRound },
      { href: "/products", label: "Products", icon: Package },
      { href: "/orders", label: "Orders", icon: ShoppingBag },
      { href: "/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    label: "Engagement & Content",
    items: [
      { href: "/reviews", label: "Reviews", icon: Star },
      { href: "/contact-queries", label: "Contact Queries", icon: MessageSquare },
      { href: "/content", label: "Content", icon: FileText },
      { href: "/reports", label: "Reports", icon: BarChart3 },
      { href: "/activities", label: "Activity Logs", icon: History },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/profile", label: "Admin Profile", icon: User },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export default function AdminSidebar({
  open,
  setOpen,
  collapsed,
  setCollapsed,
  onLogoutClick,
}) {
  const router = useRouter();

  const isActive = (href) => {
    if (href === "/") return router.pathname === "/";
    return router.pathname === href || router.pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#E2E8E1] bg-white transition-all duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-64"} w-64`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-[#E2E8E1] ${
            collapsed ? "lg:justify-center lg:gap-1 lg:px-2 justify-between px-4" : "justify-between px-4"
          }`}
        >
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/icon-192.png"
              alt="KTG Veda Logo"
              className="h-9 w-9 shrink-0 aspect-square rounded-xl border border-[#DCE5D8] bg-[#F4F2E8] object-contain p-0.5"
            />
            {!collapsed && (
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-[#174D32]">
                  KTG Veda
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#397A50]">
                  Admin Console
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1.5 text-[#4A5D52] hover:bg-[#F7F9F7] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:inline-flex rounded-lg p-1.5 text-[#4A5D52] hover:bg-[#E9F1E5] hover:text-[#174D32] cursor-pointer"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A5D52]/70">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-[#E9F1E5] text-[#174D32] font-semibold"
                          : "text-[#4A5D52] hover:bg-[#F7F9F7] hover:text-[#174D32]"
                      } ${collapsed ? "justify-center" : ""}`}
                    >
                      <Icon
                        strokeWidth={1.75}
                        className={`shrink-0 transition-all ${
                          collapsed ? "lg:h-6 lg:w-6 h-[18px] w-[18px]" : "h-[18px] w-[18px]"
                        } ${
                          active
                            ? "fill-[#397A50]/25 text-[#174D32]"
                            : "fill-[#E9F1E5] text-[#397A50]"
                        }`}
                      />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Logout Footer */}
        <div className="border-t border-[#E2E8E1] p-3">
          <button
            type="button"
            onClick={onLogoutClick}
            title={collapsed ? "Logout" : undefined}
            className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition cursor-pointer ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut
              strokeWidth={1.75}
              className={`shrink-0 fill-red-100 text-red-600 transition-all ${
                collapsed ? "lg:h-6 lg:w-6 h-[18px] w-[18px]" : "h-[18px] w-[18px]"
              }`}
            />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
