import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw, X } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function OrdersPage({ toaster }) {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("orderStatus", statusFilter);
      if (paymentFilter) params.set("paymentStatus", paymentFilter);

      const res = await Api("get", `orders?${params.toString()}`, null, router);
      setOrders(Array.isArray(res?.data) ? res.data : res?.data?.orders || []);
      setPagination(res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load orders" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, paymentFilter, router, toaster]);

  useEffect(() => {
    const t = setTimeout(loadOrders, 250);
    return () => clearTimeout(t);
  }, [loadOrders]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdating(true);
    try {
      await Api("put", `orders/${orderId}/status`, { orderStatus: nextStatus }, router);
      toaster?.({ type: "success", message: `Order updated to ${nextStatus}` });
      setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: nextStatus } : null));
      loadOrders();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to update order status" });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Orders" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Orders</h1>
          <p className="text-sm text-[#4A5D52]">Track customer orders, fulfillment, and payment status.</p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search order # or customer..."
        />
        <FilterDropdown
          label="Order Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Order Statuses" },
            { value: "placed", label: "Placed / Pending" },
            { value: "processing", label: "Processing" },
            { value: "shipped", label: "Shipped" },
            { value: "delivered", label: "Delivered" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
        <FilterDropdown
          label="Payment Status"
          value={paymentFilter}
          onChange={(v) => {
            setPaymentFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Payments" },
            { value: "paid", label: "Paid" },
            { value: "pending", label: "Pending" },
            { value: "failed", label: "Failed" },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={orders}
          emptyTitle="No orders found"
          columns={[
            { key: "orderNumber", label: "Order #", render: (r) => <span className="font-semibold text-[#174D32]">{r.orderNumber || r._id?.slice(-6)}</span> },
            { key: "customer", label: "Customer", render: (r) => r.user?.fullname || r.address?.fullname || "Guest" },
            { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
            { key: "totalAmount", label: "Total", render: (r) => `₹${Number(r.totalAmount || 0).toLocaleString("en-IN")}` },
            { key: "paymentStatus", label: "Payment", render: (r) => <StatusBadge status={r.paymentStatus} /> },
            { key: "orderStatus", label: "Status", render: (r) => <StatusBadge status={r.orderStatus} /> },
            {
              key: "actions",
              label: "Details",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => setSelectedOrder(r)}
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
          total={pagination.total || orders.length}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#E2E8E1] pb-3">
              <h2 className="text-lg font-semibold text-[#174D32]">
                Order #{selectedOrder.orderNumber || selectedOrder._id?.slice(-6)}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1 hover:bg-[#F7F9F7] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="text-sm space-y-1">
              <p><strong>Customer:</strong> {selectedOrder.user?.fullname || selectedOrder.address?.fullname}</p>
              <p><strong>Total:</strong> ₹{Number(selectedOrder.totalAmount || 0).toLocaleString("en-IN")}</p>
              <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod || "—"}</p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Update Order Status
              </label>
              <select
                disabled={updating}
                value={selectedOrder.orderStatus || "placed"}
                onChange={(e) => handleStatusUpdate(selectedOrder._id, e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              >
                {["placed", "processing", "shipped", "out_for_delivery", "delivered", "cancelled"].map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default isAuth(OrdersPage);
