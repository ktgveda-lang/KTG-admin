import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Eye, RefreshCw } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import SideDrawer from "@/components/ui/SideDrawer";
import { Api } from "@/services/service";

const ACTION_BADGE = {
  CREATE: "bg-[#E9F1E5] text-[#174D32]",
  UPDATE: "bg-blue-50 text-blue-700",
  STATUS_CHANGE: "bg-amber-50 text-amber-700",
  DELETE: "bg-red-50 text-red-700",
  LOGIN: "bg-emerald-50 text-emerald-700",
  PAYMENT_VERIFY: "bg-purple-50 text-purple-700",
};

function ActivitiesPage({ toaster }) {
  const router = useRouter();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, todayCount: 0, modules: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [selectedLog, setSelectedLog] = useState(null);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search.trim()) params.set("search", search.trim());
      if (moduleFilter) params.set("module", moduleFilter);
      if (actionFilter) params.set("action", actionFilter);
      if (roleFilter) params.set("actorRole", roleFilter);

      const res = await Api("get", `activities?${params.toString()}`, null, router);
      const payload = res?.data && !Array.isArray(res.data) ? res.data : {};
      const list = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(payload.data)
          ? payload.data
          : [];
      setLogs(list);
      if (payload.stats || res?.stats) setStats(payload.stats || res.stats);
      setPagination(payload.pagination || res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load activity logs" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, moduleFilter, actionFilter, roleFilter, router, toaster]);

  useEffect(() => {
    const t = setTimeout(loadActivities, 200);
    return () => clearTimeout(t);
  }, [loadActivities]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Activity Logs" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Activity &amp; Audit Logs</h1>
          <p className="text-sm text-[#4A5D52]">
            Track who did what across products, orders, payments, customers, reviews, CMS, and settings.
          </p>
        </div>
        <button
          type="button"
          onClick={loadActivities}
          className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-4 py-2 text-sm font-medium text-[#174D32] hover:bg-[#E9F1E5]/60 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Matching Activities</p>
          <p className="mt-2 text-2xl font-bold text-[#174D32]">{stats.total || 0}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Today&apos;s Actions</p>
          <p className="mt-2 text-2xl font-bold text-[#397A50]">{stats.todayCount || 0}</p>
        </div>
        <div className="rounded-2xl border border-[#E2E8E1] bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase text-[#4A5D52]">Most Active Module</p>
          <p className="mt-2 text-xl font-bold capitalize text-[#174D32]">
            {stats.modules?.[0]?.module || "—"}
          </p>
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
          placeholder="Search actor, email, summary, or path..."
          className="flex-1 min-w-[220px]"
        />
        <FilterDropdown
          label="Module"
          value={moduleFilter}
          onChange={(v) => {
            setModuleFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Modules" },
            { value: "products", label: "Products" },
            { value: "orders", label: "Orders" },
            { value: "payments", label: "Payments" },
            { value: "reviews", label: "Reviews" },
            { value: "cms", label: "CMS Content" },
            { value: "settings", label: "Settings" },
            { value: "auth", label: "Auth / Users" },
            { value: "leads", label: "Leads" },
            { value: "newsletter", label: "Newsletter" },
          ]}
        />
        <FilterDropdown
          label="Action"
          value={actionFilter}
          onChange={(v) => {
            setActionFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Actions" },
            { value: "CREATE", label: "Create" },
            { value: "UPDATE", label: "Update" },
            { value: "STATUS_CHANGE", label: "Status Change" },
            { value: "DELETE", label: "Delete" },
            { value: "LOGIN", label: "Login" },
            { value: "PAYMENT_VERIFY", label: "Payment Verify" },
          ]}
        />
        <FilterDropdown
          label="Actor Role"
          value={roleFilter}
          onChange={(v) => {
            setRoleFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Roles" },
            { value: "admin", label: "Admin" },
            { value: "user", label: "Customer" },
            { value: "guest", label: "Guest" },
          ]}
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={logs}
          emptyTitle="No activity logs recorded yet"
          columns={[
            {
              key: "createdAt",
              label: "Time",
              render: (r) => (
                <span className="text-xs text-[#4A5D52] whitespace-nowrap">
                  {new Date(r.createdAt).toLocaleString("en-IN")}
                </span>
              ),
            },
            {
              key: "actor",
              label: "Actor",
              render: (r) => (
                <div>
                  <p className="font-semibold text-[#174D32] text-xs">{r.actorName || "Guest"}</p>
                  <p className="text-[11px] uppercase text-[#4A5D52]">{r.actorRole || "guest"}</p>
                </div>
              ),
            },
            {
              key: "module",
              label: "Module",
              render: (r) => (
                <span className="rounded-full bg-[#F8F5E9] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#174D32]">
                  {r.module}
                </span>
              ),
            },
            {
              key: "action",
              label: "Action",
              render: (r) => (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    ACTION_BADGE[r.action] || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {r.action}
                </span>
              ),
            },
            {
              key: "summary",
              label: "Summary",
              render: (r) => <span className="line-clamp-2 max-w-sm text-xs">{r.summary}</span>,
            },
            {
              key: "statusCode",
              label: "HTTP",
              render: (r) => (
                <span
                  className={`font-mono text-xs font-semibold ${
                    r.statusCode >= 400 ? "text-red-600" : "text-[#397A50]"
                  }`}
                >
                  {r.statusCode}
                </span>
              ),
            },
            {
              key: "view",
              label: "Details",
              render: (r) => (
                <button
                  type="button"
                  onClick={() => setSelectedLog(r)}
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
          total={pagination.total || logs.length}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </div>

      <SideDrawer
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="Activity Details"
        subtitle={selectedLog?.module || ""}
        size="md"
      >
        {selectedLog && (
          <div className="space-y-4 text-sm">
            <div className="rounded-2xl border border-[#E2E8E1] bg-[#F7F9F7] p-4 space-y-1.5 text-xs">
              <p><strong>Actor:</strong> {selectedLog.actorName} ({selectedLog.actorRole})</p>
              {selectedLog.actorEmail && <p><strong>Email:</strong> {selectedLog.actorEmail}</p>}
              <p><strong>Module / Action:</strong> {selectedLog.module} · {selectedLog.action}</p>
              <p><strong>Endpoint:</strong> {selectedLog.method} {selectedLog.path}</p>
              <p><strong>Status:</strong> {selectedLog.statusCode}</p>
              <p><strong>IP Address:</strong> {selectedLog.ipAddress || "—"}</p>
              <p><strong>Time:</strong> {new Date(selectedLog.createdAt).toLocaleString("en-IN")}</p>
            </div>

            {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase text-[#4A5D52] mb-1.5">
                  Sanitized Payload
                </p>
                <pre className="overflow-x-auto rounded-xl bg-[#F7F9F7] p-3 text-xs text-[#15241C]">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </SideDrawer>
    </div>
  );
}

export default isAuth(ActivitiesPage);
