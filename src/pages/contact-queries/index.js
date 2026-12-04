import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Trash2,
} from "lucide-react";
import ContactQueryDrawer from "@/components/contact/ContactQueryDrawer";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

const ENQUIRY_TYPES = ["General Enquiry", "Product Enquiry", "Order Related", "Partnership", "Other"];
const ENQUIRY_STATUSES = ["New", "In Progress", "Responded", "Resolved", "Closed"];
const ENQUIRY_PRIORITIES = ["Low", "Medium", "High"];

function ContactQueriesPage({ toaster }) {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");

  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await Api("get", "contact-enquiries/stats", null, router);
      setStats(res?.data?.data || res?.data || null);
    } catch {}
  }, [router]);

  const loadQueries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sortOrder,
      });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (typeFilter) params.set("enquiryType", typeFilter);
      if (priorityFilter) params.set("priority", priorityFilter);

      const res = await Api("get", `contact-enquiries?${params.toString()}`, null, router);
      const payload = res?.data?.data !== undefined ? res.data : res;
      setItems(Array.isArray(payload?.data) ? payload.data : []);
      setPagination(payload?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load contact queries" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortOrder, search, statusFilter, typeFilter, priorityFilter, router, toaster]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const t = setTimeout(loadQueries, 200);
    return () => clearTimeout(t);
  }, [loadQueries]);

  const refreshAll = () => {
    loadStats();
    loadQueries();
  };

  const handleUpdate = async (id, payload) => {
    setSaving(true);
    try {
      const res = await Api("put", `contact-enquiries/${id}`, payload, router);
      const updated = res?.data?.data || res?.data;
      toaster?.({ type: "success", message: "Query updated" });
      if (selected && selected._id === id && updated) setSelected(updated);
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update query" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `contact-enquiries/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Query deleted" });
      if (selected?._id === deleteTarget._id) setSelected(null);
      setDeleteTarget(null);
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not delete query" });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const base = (process.env.NEXT_PUBLIC_API_URL || "https://ktg-backend.onrender.com").replace(/\/+$/, "");
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (typeFilter) params.set("enquiryType", typeFilter);
      if (priorityFilter) params.set("priority", priorityFilter);
      const res = await fetch(`${base}/contact-enquiries/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ktg-veda-contact-queries.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toaster?.({ type: "error", message: "Export failed" });
    }
  };

  const byStatus = stats?.byStatus || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Contact Queries" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Contact Queries</h1>
          <p className="text-sm text-[#4A5D52]">Manage customer enquiries submitted from KTG Veda website.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Total Queries", val: stats?.total ?? 0, Icon: MessageSquare },
          { label: "New Queries", val: byStatus["New"] ?? 0, Icon: Mail },
          { label: "In Progress", val: byStatus["In Progress"] ?? 0, Icon: Clock },
          { label: "Responded", val: byStatus["Responded"] ?? 0, Icon: Phone },
          { label: "Resolved", val: byStatus["Resolved"] ?? 0, Icon: CheckCircle2 },
        ].map(({ label, val, Icon }) => (
          <div key={label} className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5D52]">{label}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E9F1E5] text-[#174D32]">
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-[#15241C]">{val}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search name, email, phone, subject..."
          className="lg:col-span-2"
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[{ value: "", label: "All Statuses" }, ...ENQUIRY_STATUSES.map((s) => ({ value: s, label: s }))]}
        />
        <FilterDropdown
          label="Enquiry Type"
          value={typeFilter}
          onChange={(v) => {
            setTypeFilter(v);
            setPage(1);
          }}
          options={[{ value: "", label: "All Types" }, ...ENQUIRY_TYPES.map((t) => ({ value: t, label: t }))]}
        />
        <FilterDropdown
          label="Priority"
          value={priorityFilter}
          onChange={(v) => {
            setPriorityFilter(v);
            setPage(1);
          }}
          options={[{ value: "", label: "All Priorities" }, ...ENQUIRY_PRIORITIES.map((p) => ({ value: p, label: p }))]}
        />
        <FilterDropdown
          label="Sort"
          value={sortOrder}
          onChange={setSortOrder}
          options={[
            { value: "desc", label: "Latest First" },
            { value: "asc", label: "Oldest First" },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={items}
          emptyTitle="No contact queries found"
          emptyDescription="Customer enquiries submitted on the website will appear here."
          columns={[
            {
              key: "name",
              label: "Customer",
              render: (r) => (
                <div>
                  <p className="font-semibold text-[#174D32]">{r.name}</p>
                  <p className="text-xs text-[#4A5D52]">{r.email}</p>
                </div>
              ),
            },
            { key: "phone", label: "Phone", render: (r) => <span className="font-mono text-xs">{r.phone}</span> },
            { key: "subject", label: "Subject", render: (r) => <span className="line-clamp-1 max-w-[180px]">{r.subject}</span> },
            { key: "enquiryType", label: "Type", render: (r) => <span className="text-xs">{r.enquiryType}</span> },
            { key: "priority", label: "Priority", render: (r) => <StatusBadge status={r.priority} /> },
            { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
            {
              key: "createdAt",
              label: "Submitted",
              render: (r) => <span className="text-xs text-[#4A5D52]">{new Date(r.createdAt).toLocaleDateString()}</span>,
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setSelected(r)}
                    title="View details"
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    title="Delete"
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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
          onLimitChange={(n) => {
            setLimit(n);
            setPage(1);
          }}
        />
      </div>

      <ContactQueryDrawer
        query={selected}
        saving={saving}
        onClose={() => setSelected(null)}
        onUpdate={handleUpdate}
        onCopy={(val, label) => {
          navigator.clipboard?.writeText(val);
          toaster?.({ type: "success", message: `${label} copied` });
        }}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete enquiry from ${deleteTarget?.name || "customer"}?`}
        description="This permanently removes the contact enquiry."
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(ContactQueriesPage);
