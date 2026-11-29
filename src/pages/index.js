import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  UserCheck,
  Users,
  UserX,
} from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function StatCard({ label, value, sub, icon: Icon, tone = "green" }) {
  const iconBg =
    tone === "amber"
      ? "bg-amber-50 text-amber-700"
      : tone === "red"
        ? "bg-red-50 text-red-700"
        : "bg-[#E9F1E5] text-[#174D32]";

  return (
    <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs transition hover:shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#4A5D52]">
          {label}
        </span>
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#15241C]">{value}</p>
      {sub && <p className="mt-1 text-xs text-[#4A5D52]">{sub}</p>}
    </div>
  );
}

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [overview, setOverview] = useState(null);
  const [salesChart, setSalesChart] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [ov, chart, top, recent, stock] = await Promise.all([
        Api("get", "dashboard/overview"),
        Api("get", "dashboard/sales-chart?period=monthly"),
        Api("get", "dashboard/top-products?limit=5"),
        Api("get", "dashboard/recent-orders?limit=6"),
        Api("get", "dashboard/low-stock?limit=5"),
      ]);
      setOverview(ov?.data || null);
      setSalesChart(Array.isArray(chart?.data) ? chart.data : []);
      setTopProducts(Array.isArray(top?.data) ? top.data : []);
      setRecentOrders(Array.isArray(recent?.data) ? recent.data : []);
      setLowStock(Array.isArray(stock?.data) ? stock.data : []);
    } catch (err) {
      setError(err?.message || "Failed to load dashboard analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const maxRevenue = Math.max(
    1,
    ...salesChart.map((item) => Number(item.revenue || item.total || 0)),
  );

  const byStatus = overview?.orders?.byStatus || {};
  const completedOrders = byStatus.delivered || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Dashboard" }]} />
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#174D32]">
            Overview Dashboard
          </h1>
          <p className="text-sm text-[#4A5D52]">
            Live store metrics, customer activity, and order analytics.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-4 py-2 text-sm font-medium text-[#15241C] hover:bg-[#E9F1E5]/60 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26]"
          >
            Manage Customers
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <CardSkeleton count={8} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Customers"
            value={overview?.users?.total ?? 0}
            sub={`${overview?.users?.thisMonth ?? 0} new this month`}
            icon={Users}
          />
          <StatCard
            label="Active Customers"
            value={overview?.users?.active ?? 0}
            sub="Verified & active accounts"
            icon={UserCheck}
          />
          <StatCard
            label="Suspended Customers"
            value={overview?.users?.suspended ?? 0}
            sub="Blocked or suspended"
            icon={UserX}
            tone="red"
          />
          <StatCard
            label="Total Products"
            value={overview?.products?.total ?? 0}
            sub={`${overview?.products?.active ?? 0} active listings`}
            icon={Package}
          />
          <StatCard
            label="Total Orders"
            value={overview?.orders?.total ?? 0}
            sub={`${overview?.orders?.thisMonth ?? 0} this month`}
            icon={ShoppingBag}
          />
          <StatCard
            label="Pending Orders"
            value={overview?.orders?.pending ?? 0}
            sub="Placed & processing"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            label="Completed Orders"
            value={completedOrders}
            sub="Delivered orders"
            icon={CheckCircle2}
          />
          <StatCard
            label="Total Revenue"
            value={`₹${Number(overview?.revenue?.total || 0).toLocaleString("en-IN")}`}
            sub={`₹${Number(overview?.revenue?.thisMonth || 0).toLocaleString("en-IN")} this month`}
            icon={DollarSign}
          />
        </div>
      )}

      {/* Charts & Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#15241C]">Revenue Insights</h2>
              <p className="text-xs text-[#4A5D52]">Monthly confirmed revenue</p>
            </div>
            <Link href="/reports" className="text-xs font-semibold text-[#397A50] hover:underline">
              Full Reports
            </Link>
          </div>

          {salesChart.length === 0 ? (
            <p className="py-16 text-center text-xs text-[#4A5D52]">
              No revenue data recorded yet.
            </p>
          ) : (
            <div className="mt-6 flex items-end gap-2 sm:gap-3 h-52 pt-4">
              {salesChart.map((item, idx) => {
                const val = Number(item.revenue || item.total || 0);
                const heightPct = Math.max(6, Math.round((val / maxRevenue) * 100));
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                    <div
                      title={`${item.label || item.month || ""}: ₹${val.toLocaleString("en-IN")}`}
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[32px] rounded-t-lg bg-[#397A50] hover:bg-[#174D32] transition-colors"
                    />
                    <span className="text-[11px] text-[#4A5D52] truncate max-w-full">
                      {item.label || item.month || idx + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-[#15241C]">Order Status Distribution</h2>
          <p className="text-xs text-[#4A5D52]">Breakdown across all orders</p>

          <div className="mt-5 space-y-3">
            {Object.keys(byStatus).length === 0 ? (
              <p className="py-10 text-center text-xs text-[#4A5D52]">No orders recorded yet.</p>
            ) : (
              Object.entries(byStatus).map(([statusKey, count]) => (
                <div
                  key={statusKey}
                  className="flex items-center justify-between rounded-xl border border-[#E2E8E1] px-3.5 py-2.5"
                >
                  <StatusBadge status={statusKey} />
                  <span className="text-sm font-semibold text-[#15241C]">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders & Low Stock / Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8E1] px-6 py-4">
            <h2 className="text-base font-semibold text-[#15241C]">Recent Orders</h2>
            <Link href="/orders" className="text-xs font-semibold text-[#397A50] hover:underline">
              View all orders
            </Link>
          </div>
          <ReusableDataTable
            loading={loading}
            data={recentOrders}
            emptyTitle="No recent orders"
            emptyDescription="New customer orders will appear here."
            columns={[
              {
                key: "orderNumber",
                label: "Order",
                render: (row) => (
                  <span className="font-semibold text-[#174D32]">
                    {row.orderNumber || row._id?.slice(-6)}
                  </span>
                ),
              },
              {
                key: "customer",
                label: "Customer",
                render: (row) => row.user?.fullname || row.address?.fullname || "Guest",
              },
              {
                key: "totalAmount",
                label: "Total",
                render: (row) => `₹${Number(row.totalAmount || 0).toLocaleString("en-IN")}`,
              },
              {
                key: "orderStatus",
                label: "Status",
                render: (row) => <StatusBadge status={row.orderStatus} />,
              },
            ]}
          />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#15241C]">Top Products</h2>
              <Link href="/products" className="text-xs font-semibold text-[#397A50] hover:underline">
                Catalog
              </Link>
            </div>
            <div className="mt-4 space-y-2.5">
              {topProducts.length === 0 ? (
                <p className="text-xs text-[#4A5D52]">No product sales recorded yet.</p>
              ) : (
                topProducts.map((p, idx) => (
                  <div key={p._id || idx} className="flex items-center justify-between text-sm">
                    <span className="truncate font-medium text-[#15241C]">
                      {p.name || p.title || "Product"}
                    </span>
                    <span className="text-xs font-semibold text-[#397A50]">
                      {p.totalSold ?? p.sold ?? 0} sold
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h2 className="text-base font-semibold text-[#15241C]">Low Stock Alerts</h2>
            </div>
            <div className="mt-4 space-y-2.5">
              {lowStock.length === 0 ? (
                <p className="text-xs text-[#4A5D52]">All products are well stocked.</p>
              ) : (
                lowStock.map((item) => (
                  <div key={item._id} className="flex items-center justify-between text-sm">
                    <span className="truncate text-[#15241C]">{item.name}</span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                      {item.stock ?? 0} left
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default isAuth(AdminDashboard);
