import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import { Api } from "@/services/service";

function ReportsPage({ toaster }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [reports, setReports] = useState({
    orders: null,
    revenue: null,
    users: null,
    products: null,
  });

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (dateFrom) q.set("startDate", dateFrom);
      if (dateTo) q.set("endDate", dateTo);
      const qs = q.toString() ? `?${q.toString()}` : "";

      const [orders, revenue, users, products] = await Promise.all([
        Api("get", `reports/orders${qs}`, null, router),
        Api("get", `reports/revenue${qs}`, null, router),
        Api("get", `reports/users${qs}`, null, router),
        Api("get", `reports/products${qs}`, null, router),
      ]);
      setReports({
        orders: orders?.data || null,
        revenue: revenue?.data || null,
        users: users?.data || null,
        products: products?.data || null,
      });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load reports" });
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, router, toaster]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Reports" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Reports &amp; Analytics</h1>
          <p className="text-sm text-[#4A5D52]">Aggregated revenue, order, customer, and product performance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            Apply
          </button>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#174D32]">Revenue Summary</h2>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F7F9F7] p-4 text-xs text-[#15241C]">
              {JSON.stringify(reports.revenue, null, 2)}
            </pre>
          </div>
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#174D32]">Orders Summary</h2>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F7F9F7] p-4 text-xs text-[#15241C]">
              {JSON.stringify(reports.orders, null, 2)}
            </pre>
          </div>
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#174D32]">Customer Growth</h2>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F7F9F7] p-4 text-xs text-[#15241C]">
              {JSON.stringify(reports.users, null, 2)}
            </pre>
          </div>
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#174D32]">Product Performance</h2>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-[#F7F9F7] p-4 text-xs text-[#15241C]">
              {JSON.stringify(reports.products, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default isAuth(ReportsPage);
