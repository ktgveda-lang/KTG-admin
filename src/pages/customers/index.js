import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Download, Eye, RefreshCw, ShieldAlert, ShieldCheck, UserX } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

function CustomersPage({ toaster }) {
  const router = useRouter();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [modal, setModal] = useState({ open: false, user: null, nextStatus: "" });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        role: "user",
        page: String(page),
        limit: String(limit),
        sortBy,
        sortOrder,
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await Api("get", `auth/users?${params.toString()}`, null, router);
      setCustomers(Array.isArray(res?.data) ? res.data : []);
      setPagination(res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load customers" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, dateFrom, dateTo, sortBy, sortOrder, router, toaster]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 250);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  const handleSort = (colKey) => {
    if (sortBy === colKey) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(colKey);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const handleStatusConfirm = async (reason) => {
    if (!modal.user) return;
    setActionLoading(true);
    try {
      const res = await Api(
        "put",
        "auth/users/status",
        {
          userId: modal.user._id,
          status: modal.nextStatus,
          ...(reason ? { reason } : {}),
        },
        router,
      );
      toaster?.({
        type: "success",
        message: res?.message || `Customer marked as ${modal.nextStatus}`,
      });
      setModal({ open: false, user: null, nextStatus: "" });
      fetchCustomers();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to update customer status" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCsv = () => {
    if (!customers.length) return;
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Registered",
      "Orders",
      "Total Spent",
      "Status",
    ];
    const rows = customers.map((c) => [
      c._id,
      c.fullname || "",
      c.email || "",
      c.phone || "",
      c.createdAt ? new Date(c.createdAt).toISOString().split("T")[0] : "",
      c.ordersCount ?? 0,
      c.totalSpent ?? 0,
      c.status || "active",
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ktg-veda-customers-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Customers" }]} />
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#174D32]">
            Customers
          </h1>
          <p className="text-sm text-[#4A5D52]">
            Manage registered KTG Veda customers, order history, and account statuses.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCustomers}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium text-[#15241C] hover:bg-[#E9F1E5]/50 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={customers.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search name, email, or phone..."
            className="lg:col-span-2"
          />

          <FilterDropdown
            label="Account Status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: "", label: "All Statuses" },
              { value: "active", label: "Active" },
              { value: "deactivated", label: "Deactivated" },
              { value: "suspended", label: "Suspended / Blocked" },
            ]}
          />

          <input
            type="date"
            aria-label="Registered from"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm text-[#15241C] outline-none focus:border-[#397A50]"
          />

          <input
            type="date"
            aria-label="Registered to"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-2 text-sm text-[#15241C] outline-none focus:border-[#397A50]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={customers}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          emptyTitle="No customers match your filters"
          emptyDescription="Try clearing search or date filters to see registered customers."
          columns={[
            {
              key: "_id",
              label: "ID",
              render: (row) => (
                <span className="font-mono text-xs text-[#4A5D52]">
                  #{String(row._id).slice(-6)}
                </span>
              ),
            },
            {
              key: "fullname",
              label: "Customer",
              sortable: true,
              render: (row) => {
                const initials = String(row.fullname || "U")
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E9F1E5] text-xs font-bold text-[#174D32]">
                      {initials}
                    </span>
                    <div>
                      <Link
                        href={`/customers/${row._id}`}
                        className="font-semibold text-[#174D32] hover:underline"
                      >
                        {row.fullname}
                      </Link>
                      <p className="text-xs text-[#4A5D52]">{row.email}</p>
                    </div>
                  </div>
                );
              },
            },
            {
              key: "phone",
              label: "Mobile",
              render: (row) => <span className="text-xs">{row.phone || "—"}</span>,
            },
            {
              key: "createdAt",
              label: "Registered",
              sortable: true,
              render: (row) => (
                <span className="text-xs text-[#4A5D52]">
                  {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—"}
                </span>
              ),
            },
            {
              key: "ordersCount",
              label: "Orders",
              render: (row) => <span className="font-medium">{row.ordersCount ?? 0}</span>,
            },
            {
              key: "totalSpent",
              label: "Total Spent",
              render: (row) => (
                <span className="font-medium">
                  ₹{Number(row.totalSpent || 0).toLocaleString("en-IN")}
                </span>
              ),
            },
            {
              key: "status",
              label: "Status",
              sortable: true,
              render: (row) => <StatusBadge status={row.isBlocked ? "suspended" : row.status} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (row) => (
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/customers/${row._id}`}
                    title="View details"
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5]"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  {row.status !== "active" && (
                    <button
                      type="button"
                      title="Activate account"
                      onClick={() => setModal({ open: true, user: row, nextStatus: "active" })}
                      className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4" />
                    </button>
                  )}
                  {row.status !== "deactivated" && (
                    <button
                      type="button"
                      title="Deactivate account"
                      onClick={() =>
                        setModal({ open: true, user: row, nextStatus: "deactivated" })
                      }
                      className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 cursor-pointer"
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  )}
                  {row.status !== "suspended" && (
                    <button
                      type="button"
                      title="Suspend / Block account"
                      onClick={() => setModal({ open: true, user: row, nextStatus: "suspended" })}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <ShieldAlert className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />

        <Pagination
          page={page}
          totalPages={pagination.totalPages || 1}
          total={pagination.total || 0}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={(next) => {
            setLimit(next);
            setPage(1);
          }}
        />
      </div>

      <ConfirmationModal
        open={modal.open}
        title={`Mark ${modal.user?.fullname || "customer"} as ${modal.nextStatus}?`}
        description={
          modal.nextStatus === "suspended"
            ? "Suspended customers are immediately blocked from signing in or placing orders."
            : modal.nextStatus === "deactivated"
              ? "Deactivated accounts cannot sign in until reactivated."
              : "This customer will regain full access to their account."
        }
        confirmLabel={`Confirm ${modal.nextStatus}`}
        confirmTone={modal.nextStatus === "suspended" ? "danger" : "primary"}
        requireReason={modal.nextStatus === "suspended"}
        reasonLabel="Suspension Reason"
        loading={actionLoading}
        onConfirm={handleStatusConfirm}
        onClose={() => setModal({ open: false, user: null, nextStatus: "" })}
      />
    </div>
  );
}

export default isAuth(CustomersPage);
