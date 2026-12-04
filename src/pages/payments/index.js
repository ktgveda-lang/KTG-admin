import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SearchBar from "@/components/ui/SearchBar";
import FilterDropdown from "@/components/ui/FilterDropdown";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";
import SideDrawer from "@/components/ui/SideDrawer";
import { Api } from "@/services/service";

function PaymentsPage({ toaster }) {
  const router = useRouter();
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    successCount: 0,
    pendingCount: 0,
    failedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedPayment, setSelectedPayment] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (statusFilter) params.set("status", statusFilter);
      if (methodFilter) params.set("method", methodFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await Api("get", `payments?${params.toString()}`, null, router);
      const payload = res?.data && !Array.isArray(res.data) ? res.data : {};
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(payload.data)
          ? payload.data
          : [];
      setPayments(list);
      if (payload.stats || res?.stats) setStats(payload.stats || res.stats);
      setPagination(payload.pagination || res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load payments" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, methodFilter, search, router, toaster]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "Payments" }]} />
        <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Payments &amp; Transactions</h1>
        <p className="text-sm text-[#4A5D52]">
          Monitor Razorpay payments, COD collections, gateway IDs, and transaction statuses.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Collected (Online)</p>
          <p className="mt-2 text-2xl font-bold text-[#174D32]">
            ₹{Number(stats.totalRevenue || 0).toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Successful</p>
          <p className="mt-2 text-2xl font-bold text-[#397A50]">{stats.successCount || 0}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Pending</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">{stats.pendingCount || 0}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Failed</p>
          <p className="mt-2 text-2xl font-bold text-red-600">{stats.failedCount || 0}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search Razorpay Payment ID or Order ID..."
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Statuses" },
            { value: "success", label: "Success" },
            { value: "pending", label: "Pending" },
            { value: "failed", label: "Failed" },
            { value: "refunded", label: "Refunded" },
          ]}
        />
        <FilterDropdown
          label="Method"
          value={methodFilter}
          onChange={(v) => {
            setMethodFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Methods" },
            { value: "razorpay", label: "Razorpay" },
            { value: "COD", label: "COD" },
            { value: "UPI", label: "UPI" },
            { value: "card", label: "Card" },
          ]}
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={payments}
          emptyTitle="No payment transactions yet"
          columns={[
            {
              key: "order",
              label: "Order #",
              render: (r) => (
                <span className="font-semibold text-[#174D32]">
                  {r.order?.orderNumber || r.order?._id?.slice(-6) || "—"}
                </span>
              ),
            },
            {
              key: "customer",
              label: "Customer",
              render: (r) =>
                r.user?.fullname || r.order?.address?.fullname || r.order?.guest?.fullname || "Guest",
            },
            {
              key: "method",
              label: "Method",
              render: (r) => (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[#174D32]">
                  <CreditCard className="h-3.5 w-3.5 text-[#397A50]" />
                  {r.method || "—"}
                </span>
              ),
            },
            {
              key: "amount",
              label: "Amount",
              render: (r) => `₹${Number(r.amount || 0).toLocaleString("en-IN")}`,
            },
            {
              key: "gatewayPaymentId",
              label: "Payment ID",
              render: (r) => (
                <span className="font-mono text-xs text-[#4A5D52]">
                  {r.gatewayPaymentId || r.gatewayOrderId || "—"}
                </span>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => <StatusBadge status={r.status} />,
            },
            {
              key: "createdAt",
              label: "Date",
              render: (r) => new Date(r.createdAt).toLocaleDateString("en-IN"),
            },
            {
              key: "actions",
              label: "View",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => setSelectedPayment(r)}
                  className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                </button>
              ),
            },
          ]}
        />
        <Pagination
          page={page}
          totalPages={pagination.totalPages || 1}
          total={pagination.total || payments.length}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </div>

      <SideDrawer
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title={`Payment ${selectedPayment?.gatewayPaymentId || selectedPayment?._id?.slice(-6) || ""}`}
        subtitle="Transaction Details"
        size="md"
      >
        {selectedPayment && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl border border-[#E2E8E1] bg-[#F7F9F7] p-4 space-y-2">
              <p>
                <strong>Order #:</strong>{" "}
                {selectedPayment.order?.orderNumber || selectedPayment.order?._id || "—"}
              </p>
              <p>
                <strong>Amount:</strong> ₹{Number(selectedPayment.amount || 0).toLocaleString("en-IN")}{" "}
                ({selectedPayment.currency || "INR"})
              </p>
              <p>
                <strong>Method:</strong> {selectedPayment.method}
              </p>
              <p>
                <strong>Status:</strong> <StatusBadge status={selectedPayment.status} />
              </p>
              <p>
                <strong>Gateway:</strong> {selectedPayment.gatewayName || "—"}
              </p>
              <p className="break-all">
                <strong>Gateway Order ID:</strong> {selectedPayment.gatewayOrderId || "—"}
              </p>
              <p className="break-all">
                <strong>Gateway Payment ID:</strong> {selectedPayment.gatewayPaymentId || "—"}
              </p>
              {selectedPayment.failureReason && (
                <p className="text-red-600">
                  <strong>Failure Reason:</strong> {selectedPayment.failureReason}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 space-y-1.5">
              <p className="text-xs font-semibold uppercase text-[#4A5D52]">Customer</p>
              <p>
                <strong>Name:</strong>{" "}
                {selectedPayment.user?.fullname ||
                  selectedPayment.order?.address?.fullname ||
                  selectedPayment.order?.guest?.fullname ||
                  "—"}
              </p>
              <p>
                <strong>Email:</strong>{" "}
                {selectedPayment.user?.email || selectedPayment.order?.guest?.email || "—"}
              </p>
              <p>
                <strong>Phone:</strong>{" "}
                {selectedPayment.user?.phone ||
                  selectedPayment.order?.address?.phone ||
                  selectedPayment.order?.guest?.phone ||
                  "—"}
              </p>
            </div>
          </div>
        )}
      </SideDrawer>
    </div>
  );
}

export default isAuth(PaymentsPage);
