import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Edit3, ShieldAlert, ShieldCheck, UserX } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

const TABS = ["Overview", "Orders", "Addresses", "Reviews", "Activity"];

function CustomerDetailPage({ toaster }) {
  const router = useRouter();
  const { id } = router.query;

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [modal, setModal] = useState({ open: false, nextStatus: "" });
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ fullname: "", phone: "" });
  const [saving, setSaving] = useState(false);

  const loadCustomer = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await Api("get", `auth/users/${id}`, null, router);
      const data = res?.data;
      setCustomer(data);
      setEditForm({ fullname: data?.fullname || "", phone: data?.phone || "" });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load customer details" });
    } finally {
      setLoading(false);
    }
  }, [id, router, toaster]);

  useEffect(() => {
    loadCustomer();
  }, [loadCustomer]);

  const handleStatusConfirm = async (reason) => {
    setSaving(true);
    try {
      const res = await Api(
        "put",
        "auth/users/status",
        {
          userId: customer._id,
          status: modal.nextStatus,
          ...(reason ? { reason } : {}),
        },
        router,
      );
      toaster?.({ type: "success", message: res?.message || "Customer status updated" });
      setModal({ open: false, nextStatus: "" });
      loadCustomer();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update status" });
    } finally {
      setSaving(false);
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await Api("put", `auth/users/${customer._id}`, editForm, router);
      toaster?.({ type: "success", message: res?.message || "Customer updated" });
      setEditOpen(false);
      loadCustomer();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update customer" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-[#4A5D52]">Loading customer profile...</div>
    );
  }

  if (!customer) {
    return (
      <div className="p-8 text-center text-sm text-red-600">Customer record not found.</div>
    );
  }

  const stats = customer.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: "Customers", href: "/customers" },
              { label: customer.fullname || "Details" },
            ]}
          />
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-2xl font-bold text-[#174D32]">{customer.fullname}</h1>
            <StatusBadge status={customer.isBlocked ? "suspended" : customer.status} />
          </div>
          <p className="text-sm text-[#4A5D52]">
            {customer.email} &bull; ID: <span className="font-mono">{customer._id}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium text-[#15241C] hover:bg-[#F7F9F7] cursor-pointer"
          >
            <Edit3 className="h-4 w-4" />
            Edit
          </button>

          {customer.status !== "active" && (
            <button
              type="button"
              onClick={() => setModal({ open: true, nextStatus: "active" })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4" />
              Activate
            </button>
          )}
          {customer.status !== "deactivated" && (
            <button
              type="button"
              onClick={() => setModal({ open: true, nextStatus: "deactivated" })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <UserX className="h-4 w-4" />
              Deactivate
            </button>
          )}
          {customer.status !== "suspended" && (
            <button
              type="button"
              onClick={() => setModal({ open: true, nextStatus: "suspended" })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4" />
              Suspend / Block
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8E1] pb-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition cursor-pointer ${
              activeTab === tab
                ? "bg-[#174D32] text-white"
                : "text-[#4A5D52] hover:bg-[#E9F1E5] hover:text-[#174D32]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              ["Total Orders", stats.ordersCount ?? 0],
              ["Completed", stats.completedOrdersCount ?? 0],
              ["Pending", stats.pendingOrdersCount ?? 0],
              ["Cancelled", stats.cancelledOrdersCount ?? 0],
              ["Total Spent", `₹${Number(stats.totalSpent || 0).toLocaleString("en-IN")}`],
              ["Avg Order", `₹${Number(stats.avgOrderValue || 0).toLocaleString("en-IN")}`],
            ].map(([label, val]) => (
              <div
                key={label}
                className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs"
              >
                <p className="text-xs text-[#4A5D52]">{label}</p>
                <p className="mt-1.5 text-xl font-bold text-[#15241C]">{val}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-[#15241C]">Account Information</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
                  <dt className="text-[#4A5D52]">Phone</dt>
                  <dd className="font-medium">{customer.phone || "—"}</dd>
                </div>
                <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
                  <dt className="text-[#4A5D52]">Email Verified</dt>
                  <dd className="font-medium">{customer.isVerified ? "Yes" : "No"}</dd>
                </div>
                <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
                  <dt className="text-[#4A5D52]">Registered</dt>
                  <dd className="font-medium">
                    {customer.createdAt ? new Date(customer.createdAt).toLocaleString() : "—"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5D52]">Last Login</dt>
                  <dd className="font-medium">
                    {customer.lastLogin ? new Date(customer.lastLogin).toLocaleString() : "Never"}
                  </dd>
                </div>
              </dl>
              {customer.statusReason && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <strong>Status Reason:</strong> {customer.statusReason}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-[#15241C]">Default Address</h2>
              {customer.defaultAddress ? (
                <div className="mt-4 text-sm text-[#4A5D52] space-y-1">
                  <p className="font-semibold text-[#15241C]">
                    {customer.defaultAddress.fullname || customer.fullname}
                  </p>
                  <p>{customer.defaultAddress.line1}</p>
                  {customer.defaultAddress.line2 && <p>{customer.defaultAddress.line2}</p>}
                  <p>
                    {customer.defaultAddress.city}, {customer.defaultAddress.state}{" "}
                    {customer.defaultAddress.pincode}
                  </p>
                  <p>{customer.defaultAddress.country}</p>
                </div>
              ) : (
                <p className="mt-4 text-sm text-[#4A5D52]">No saved address found.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "Orders" && (
        <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
          <ReusableDataTable
            data={customer.orders || []}
            emptyTitle="No orders yet"
            emptyDescription="This customer has not placed any orders."
            columns={[
              { key: "orderNumber", label: "Order #" },
              {
                key: "createdAt",
                label: "Date",
                render: (r) => new Date(r.createdAt).toLocaleDateString(),
              },
              {
                key: "totalAmount",
                label: "Total",
                render: (r) => `₹${Number(r.totalAmount || 0).toLocaleString("en-IN")}`,
              },
              {
                key: "paymentStatus",
                label: "Payment",
                render: (r) => <StatusBadge status={r.paymentStatus} />,
              },
              {
                key: "orderStatus",
                label: "Order Status",
                render: (r) => <StatusBadge status={r.orderStatus} />,
              },
            ]}
          />
        </div>
      )}

      {activeTab === "Addresses" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(customer.addresses || []).length === 0 ? (
            <div className="col-span-full rounded-2xl border border-[#E2E8E1] bg-white p-8 text-center text-sm text-[#4A5D52]">
              No saved addresses for this customer.
            </div>
          ) : (
            customer.addresses.map((addr) => (
              <div
                key={addr._id}
                className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs text-sm"
              >
                <p className="font-semibold text-[#15241C]">{addr.fullname}</p>
                <p className="mt-1 text-[#4A5D52]">{addr.line1}</p>
                <p className="text-[#4A5D52]">
                  {addr.city}, {addr.state} {addr.pincode}
                </p>
                <p className="text-[#4A5D52]">{addr.country}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "Reviews" && (
        <div className="space-y-3">
          {(customer.reviews || []).length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8E1] bg-white p-8 text-center text-sm text-[#4A5D52]">
              No product reviews submitted by this customer.
            </div>
          ) : (
            customer.reviews.map((rev) => (
              <div
                key={rev._id}
                className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-[#174D32]">
                    {rev.product?.name || "Product"} &bull; {rev.rating}/5
                  </p>
                  <StatusBadge status={rev.status || "pending"} />
                </div>
                <p className="mt-2 text-sm text-[#4A5D52]">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "Activity" && (
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-semibold text-[#15241C]">Enquiries &amp; Contact History</h2>
          {(customer.enquiries || []).length === 0 ? (
            <p className="text-sm text-[#4A5D52]">No contact enquiries recorded.</p>
          ) : (
            customer.enquiries.map((q) => (
              <div key={q._id} className="border-b border-[#E2E8E1] pb-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#15241C]">{q.subject || "Enquiry"}</span>
                  <StatusBadge status={q.status || "new"} />
                </div>
                <p className="mt-1 text-[#4A5D52]">{q.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      <ConfirmationModal
        open={modal.open}
        title={`Mark ${customer.fullname} as ${modal.nextStatus}?`}
        description="This updates the customer's access immediately."
        confirmLabel={`Confirm ${modal.nextStatus}`}
        confirmTone={modal.nextStatus === "suspended" ? "danger" : "primary"}
        requireReason={modal.nextStatus === "suspended"}
        reasonLabel="Suspension Reason"
        loading={saving}
        onConfirm={handleStatusConfirm}
        onClose={() => setModal({ open: false, nextStatus: "" })}
      />

      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-md rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-4"
          >
            <h2 className="text-lg font-semibold text-[#15241C]">Edit Customer</h2>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={editForm.fullname}
                onChange={(e) => setEditForm({ ...editForm, fullname: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm outline-none focus:border-[#397A50]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Mobile Number
              </label>
              <input
                type="text"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm outline-none focus:border-[#397A50]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default isAuth(CustomerDetailPage);
