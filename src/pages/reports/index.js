import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import {
  OrdersStatusPieChart,
  RevenueAreaChart,
  TopProductsBarChart,
} from "@/components/admin/AnalyticsCharts";
import { Api } from "@/services/service";

function ReportsPage({ toaster }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("monthly");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [overview, setOverview] = useState(null);
  const [salesChart, setSalesChart] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, chartRes, topRes] = await Promise.all([
        Api("get", "dashboard/overview", null, router),
        Api("get", `dashboard/sales-chart?period=${period}`, null, router),
        Api("get", "dashboard/top-products?limit=6", null, router),
      ]);
      setOverview(ovRes?.data || null);
      setSalesChart(Array.isArray(chartRes?.data) ? chartRes.data : []);
      setTopProducts(Array.isArray(topRes?.data) ? topRes.data : []);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load reports" });
    } finally {
      setLoading(false);
    }
  }, [period, router, toaster]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const downloadCsv = async (endpoint, filename) => {
    try {
      const q = new URLSearchParams();
      if (dateFrom) q.set("from", dateFrom);
      if (dateTo) q.set("to", dateTo);
      const qs = q.toString() ? `?${q.toString()}` : "";
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") || "" : "";
      const base = (
        process.env.NEXT_PUBLIC_API_URL || "https://ktg-backend.onrender.com"
      ).replace(/\/+$/, "");

      const res = await fetch(`${base}/reports/${endpoint}${qs}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Export failed");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toaster?.({ type: "success", message: `${filename} CSV downloaded` });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not export report" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Reports" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Reports &amp; Analytics</h1>
          <p className="text-sm text-[#4A5D52]">
            Visual revenue, order, customer, and product performance with CSV exports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={loadReports}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* CSV Export Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs">
        <span className="text-xs font-semibold uppercase text-[#4A5D52] mr-2">
          Export CSV:
        </span>
        {[
          { ep: "revenue", label: "Revenue Report" },
          { ep: "orders", label: "Orders Report" },
          { ep: "products", label: "Products Report" },
          { ep: "users", label: "Customers Report" },
        ].map((item) => (
          <button
            key={item.ep}
            type="button"
            onClick={() => downloadCsv(item.ep, `${item.ep}-report`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-[#F8F5E9] px-3 py-1.5 text-xs font-semibold text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base font-semibold text-[#174D32]">Revenue Trend</h2>
            <p className="text-xs text-[#4A5D52]">
              Total Revenue: ₹{Number(overview?.revenue?.total || 0).toLocaleString("en-IN")}
            </p>
            <RevenueAreaChart data={salesChart} />
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base font-semibold text-[#174D32]">Orders Breakdown</h2>
            <p className="text-xs text-[#4A5D52]">
              Total Orders: {overview?.orders?.total ?? 0}
            </p>
            <OrdersStatusPieChart byStatus={overview?.orders?.byStatus || {}} />
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-3">
            <h2 className="text-base font-semibold text-[#174D32]">Product Performance</h2>
            <p className="text-xs text-[#4A5D52]">
              Units sold across active formulations
            </p>
            <TopProductsBarChart products={topProducts} />
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-[#174D32]">Customer Growth &amp; Store KPIs</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#F8F5E9] p-4">
                <p className="text-xs text-[#4A5D52]">Total Customers</p>
                <p className="mt-1 text-2xl font-bold text-[#174D32]">
                  {overview?.users?.total ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F5E9] p-4">
                <p className="text-xs text-[#4A5D52]">New This Month</p>
                <p className="mt-1 text-2xl font-bold text-[#397A50]">
                  {overview?.users?.thisMonth ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F5E9] p-4">
                <p className="text-xs text-[#4A5D52]">Active Customers</p>
                <p className="mt-1 text-2xl font-bold text-[#174D32]">
                  {overview?.users?.active ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8F5E9] p-4">
                <p className="text-xs text-[#4A5D52]">Active Products</p>
                <p className="mt-1 text-2xl font-bold text-[#174D32]">
                  {overview?.products?.active ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default isAuth(ReportsPage);
