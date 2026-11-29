import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Phone,
  Plus,
  RefreshCw,
  Upload,
} from "lucide-react";
import isAuth from "@/components/isAuth";
import BulkCallQueueModal from "@/components/leads/BulkCallQueueModal";
import LeadCallModal from "@/components/leads/LeadCallModal";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/components/leads/LeadConstants";
import LeadCreateModal from "@/components/leads/LeadCreateModal";
import LeadDetailDrawer from "@/components/leads/LeadDetailDrawer";
import LeadImportModal from "@/components/leads/LeadImportModal";
import LeadStatsBar from "@/components/leads/LeadStatsBar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api } from "@/services/service";

const TABS = [
  { id: "all", label: "All Leads" },
  { id: "new", label: "New Leads", status: "New" },
  { id: "followups", label: "Follow-ups" },
  { id: "interested", label: "Interested", status: "Interested" },
  { id: "converted", label: "Converted", status: "Converted" },
  { id: "lost", label: "Lost Leads", status: "Lost" },
  { id: "history", label: "Import History" },
];

function LeadManagementPage({ toaster }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Leads table state
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [assignedFilter, setAssignedFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  // Follow-ups & Import history
  const [followUpFilter, setFollowUpFilter] = useState("all");
  const [followUps, setFollowUps] = useState([]);
  const [importHistory, setImportHistory] = useState([]);

  // Selection & Modals
  const [selectedIds, setSelectedIds] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [drawerLeadId, setDrawerLeadId] = useState(null);
  const [callLead, setCallLead] = useState(null);
  const [bulkCallOpen, setBulkCallOpen] = useState(false);
  const [statusModal, setStatusModal] = useState({ open: false, lead: null, nextStatus: "" });

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await Api("get", "leads/stats", null, router);
      setStats(res?.data || null);
    } catch {
      // handled cleanly by empty state
    } finally {
      setStatsLoading(false);
    }
  }, [router]);

  const loadTabData = useCallback(async () => {
    setLoading(true);
    try {
      if (activeTab === "followups") {
        const res = await Api("get", `leads/follow-ups?filter=${followUpFilter}`, null, router);
        setFollowUps(Array.isArray(res?.data) ? res.data : []);
      } else if (activeTab === "history") {
        const res = await Api("get", "leads/import/history", null, router);
        setImportHistory(Array.isArray(res?.data) ? res.data : []);
      } else {
        const tabObj = TABS.find((t) => t.id === activeTab);
        const effectiveStatus = tabObj?.status || statusFilter;
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          sortBy,
          sortOrder,
        });
        if (search.trim()) params.set("search", search.trim());
        if (effectiveStatus) params.set("status", effectiveStatus);
        if (sourceFilter) params.set("source", sourceFilter);
        if (assignedFilter) params.set("assignedTo", assignedFilter);
        if (dateFrom) params.set("dateFrom", dateFrom);
        if (dateTo) params.set("dateTo", dateTo);

        const res = await Api("get", `leads?${params.toString()}`, null, router);
        setLeads(Array.isArray(res?.data) ? res.data : []);
        setPagination(res?.pagination || { total: 0, totalPages: 1 });
      }
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load lead data" });
    } finally {
      setLoading(false);
    }
  }, [
    activeTab,
    followUpFilter,
    page,
    limit,
    sortBy,
    sortOrder,
    search,
    statusFilter,
    sourceFilter,
    assignedFilter,
    dateFrom,
    dateTo,
    router,
    toaster,
  ]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    const t = setTimeout(loadTabData, 200);
    return () => clearTimeout(t);
  }, [loadTabData]);

  const refreshAll = () => {
    loadStats();
    loadTabData();
  };

  const handleSort = (colKey) => {
    if (sortBy === colKey) setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else {
      setSortBy(colKey);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === leads.length) setSelectedIds([]);
    else setSelectedIds(leads.map((l) => l._id));
  };

  const handleInlineStatus = async (lead, nextStatus) => {
    if (["Lost", "Not Interested"].includes(nextStatus)) {
      setStatusModal({ open: true, lead, nextStatus });
      return;
    }
    try {
      await Api("put", `leads/${lead._id}/status`, { status: nextStatus }, router);
      toaster?.({ type: "success", message: `Updated status to ${nextStatus}` });
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update status" });
    }
  };

  const handleStatusConfirm = async (reason) => {
    if (!statusModal.lead) return;
    try {
      await Api(
        "put",
        `leads/${statusModal.lead._id}/status`,
        { status: statusModal.nextStatus, reason },
        router,
      );
      toaster?.({ type: "success", message: `Updated status to ${statusModal.nextStatus}` });
      setStatusModal({ open: false, lead: null, nextStatus: "" });
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update status" });
    }
  };

  const handleBulkAction = async (payload) => {
    try {
      const res = await Api("post", "leads/bulk", { ids: selectedIds, ...payload }, router);
      toaster?.({ type: "success", message: res?.message || "Bulk update applied" });
      setSelectedIds([]);
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Bulk action failed" });
    }
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");
      const params = new URLSearchParams();
      if (selectedIds.length) params.set("ids", selectedIds.join(","));
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await fetch(`${base}/leads/export?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const text = await res.text();
      const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ktg-veda-leads.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toaster?.({ type: "error", message: "Export failed" });
    }
  };

  const handleMarkFollowUp = async (lead, nextStatus) => {
    const latest = lead.followUps?.[0];
    if (!latest?._id) return;
    try {
      await Api(
        "put",
        `leads/${lead._id}/follow-ups/${latest._id}`,
        { status: nextStatus },
        router,
      );
      toaster?.({ type: "success", message: `Follow-up marked as ${nextStatus}` });
      refreshAll();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to update follow-up" });
    }
  };

  const admins = stats?.admins || [];
  const selectedLeads = leads.filter((l) => selectedIds.includes(l._id));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Lead Management" }]} />
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#174D32]">
            Lead Management CRM
          </h1>
          <p className="text-sm text-[#4A5D52]">
            Track enquiries, import bulk sheets, manage follow-ups, and convert leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#174D32] bg-[#E9F1E5] px-4 py-2 text-sm font-semibold text-[#174D32] cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            Import Excel / CSV
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add New Lead
          </button>
        </div>
      </div>

      {/* Lead Dashboard KPIs */}
      <LeadStatsBar stats={stats} loading={statsLoading} />

      {/* Internal Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8E1] pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setSelectedIds([]);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-[#174D32] text-white"
                : "text-[#4A5D52] hover:bg-[#E9F1E5] hover:text-[#174D32]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && activeTab !== "followups" && activeTab !== "history" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#397A50]/30 bg-[#E9F1E5] px-4 py-3">
          <span className="text-sm font-semibold text-[#174D32]">
            {selectedIds.length} lead(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleBulkAction({ action: "status", status: e.target.value });
                e.target.value = "";
              }}
              className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-1.5 text-xs font-medium"
            >
              <option value="">Bulk Change Status...</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  handleBulkAction({
                    action: "assign",
                    assignedTo: e.target.value === "unassign" ? null : e.target.value,
                  });
                }
                e.target.value = "";
              }}
              className="rounded-xl border border-[#DCE5D8] bg-white px-3 py-1.5 text-xs font-medium"
            >
              <option value="">Bulk Assign Admin...</option>
              <option value="unassign">Unassign</option>
              {admins.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.fullname}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setBulkCallOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#397A50] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5" />
              Bulk Call Queue
            </button>
          </div>
        </div>
      )}

      {/* Tab Content: Follow-ups */}
      {activeTab === "followups" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["today", "Today's Follow-ups", stats?.followUps?.today ?? 0],
              ["upcoming", "Upcoming", stats?.followUps?.upcoming ?? 0],
              ["overdue", "Overdue", stats?.followUps?.overdue ?? 0],
              ["completed", "Completed", stats?.followUps?.completed ?? 0],
            ].map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFollowUpFilter(key)}
                className={`rounded-2xl border p-4 text-left transition cursor-pointer ${
                  followUpFilter === key
                    ? "border-[#174D32] bg-[#E9F1E5]/60"
                    : "border-[#E2E8E1] bg-white"
                }`}
              >
                <p className="text-xs text-[#4A5D52]">{label}</p>
                <p className="mt-1 text-xl font-bold text-[#174D32]">{count}</p>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
            <ReusableDataTable
              loading={loading}
              data={followUps}
              emptyTitle="No follow-ups in this view"
              columns={[
                { key: "fullname", label: "Customer", render: (r) => <span className="font-semibold text-[#174D32]">{r.fullname}</span> },
                { key: "mobile", label: "Mobile", render: (r) => <a href={`tel:${r.mobile}`} className="font-mono text-xs text-[#397A50] hover:underline">{r.mobile}</a> },
                { key: "status", label: "Lead Status", render: (r) => <StatusBadge status={r.status} /> },
                {
                  key: "nextFollowUpAt",
                  label: "Follow-up Date",
                  render: (r) => {
                    const isOverdue =
                      r.followUpStatus === "scheduled" &&
                      r.nextFollowUpAt &&
                      new Date(r.nextFollowUpAt) < new Date(new Date().setHours(0, 0, 0, 0));
                    return (
                      <div className="flex items-center gap-2">
                        <span className="text-xs">
                          {r.nextFollowUpAt ? new Date(r.nextFollowUpAt).toLocaleDateString() : "—"} {r.followUpTime || ""}
                        </span>
                        {isOverdue && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                            Overdue
                          </span>
                        )}
                      </div>
                    );
                  },
                },
                { key: "assignedTo", label: "Assigned", render: (r) => r.assignedTo?.fullname || "Unassigned" },
                {
                  key: "actions",
                  label: "Actions",
                  render: (r) => (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCallLead(r)}
                        className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                        title="Call"
                      >
                        <Phone className="h-4 w-4" />
                      </button>
                      {r.followUpStatus !== "completed" && (
                        <button
                          type="button"
                          onClick={() => handleMarkFollowUp(r, "completed")}
                          className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                          title="Mark Completed"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* Tab Content: Import History */}
      {activeTab === "history" && (
        <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
          <ReusableDataTable
            loading={loading}
            data={importHistory}
            emptyTitle="No import history yet"
            emptyDescription="Imported Excel and CSV batches will appear here."
            columns={[
              { key: "fileName", label: "File Name", render: (r) => <span className="font-medium">{r.fileName}</span> },
              { key: "createdAt", label: "Import Date", render: (r) => new Date(r.createdAt).toLocaleString() },
              { key: "importedBy", label: "Imported By", render: (r) => r.importedBy?.fullname || "Admin" },
              { key: "totalRows", label: "Total" },
              { key: "successfulRows", label: "Imported", render: (r) => <span className="font-semibold text-[#174D32]">{r.successfulRows}</span> },
              { key: "duplicateRows", label: "Duplicates" },
              { key: "failedRows", label: "Failed", render: (r) => <span className="text-red-600">{r.failedRows}</span> },
            ]}
          />
        </div>
      )}

      {/* Tab Content: Lead Listings */}
      {activeTab !== "followups" && activeTab !== "history" && (
        <>
          <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <SearchBar
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search name, phone, email..."
              className="lg:col-span-2"
            />
            {activeTab === "all" && (
              <FilterDropdown
                label="Status"
                value={statusFilter}
                onChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
                options={[
                  { value: "", label: "All Statuses" },
                  ...LEAD_STATUSES.map((s) => ({ value: s, label: s })),
                ]}
              />
            )}
            <FilterDropdown
              label="Source"
              value={sourceFilter}
              onChange={(v) => {
                setSourceFilter(v);
                setPage(1);
              }}
              options={[
                { value: "", label: "All Sources" },
                ...LEAD_SOURCES.map((s) => ({ value: s, label: s })),
              ]}
            />
            <FilterDropdown
              label="Assigned Admin"
              value={assignedFilter}
              onChange={(v) => {
                setAssignedFilter(v);
                setPage(1);
              }}
              options={[
                { value: "", label: "All Admins" },
                { value: "unassigned", label: "Unassigned" },
                ...admins.map((a) => ({ value: a._id, label: a.fullname })),
              ]}
            />
            <input
              type="date"
              aria-label="From date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
          </div>

          <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
            <ReusableDataTable
              loading={loading}
              data={leads}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              emptyTitle="No leads found"
              emptyDescription="Add a lead manually or import an Excel/CSV sheet to get started."
              columns={[
                {
                  key: "select",
                  label: (
                    <input
                      type="checkbox"
                      checked={leads.length > 0 && selectedIds.length === leads.length}
                      onChange={toggleSelectAll}
                      className="accent-[#174D32]"
                    />
                  ),
                  render: (r) => (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r._id)}
                      onChange={() => toggleSelect(r._id)}
                      className="accent-[#174D32]"
                    />
                  ),
                },
                {
                  key: "leadCode",
                  label: "Lead ID",
                  render: (r) => (
                    <span className="font-mono text-xs text-[#4A5D52]">
                      {r.leadCode || String(r._id).slice(-6)}
                    </span>
                  ),
                },
                {
                  key: "fullname",
                  label: "Customer",
                  sortable: true,
                  render: (r) => (
                    <button
                      type="button"
                      onClick={() => setDrawerLeadId(r._id)}
                      className="text-left font-semibold text-[#174D32] hover:underline cursor-pointer"
                    >
                      {r.fullname}
                    </button>
                  ),
                },
                {
                  key: "mobile",
                  label: "Mobile",
                  render: (r) => (
                    <a href={`tel:${r.mobile}`} className="font-mono text-xs text-[#397A50] hover:underline">
                      {r.mobile}
                    </a>
                  ),
                },
                { key: "city", label: "City", render: (r) => r.city || "—" },
                { key: "interestedProduct", label: "Product", render: (r) => r.interestedProduct || "—" },
                { key: "source", label: "Source", render: (r) => <span className="text-xs">{r.source}</span> },
                { key: "assignedTo", label: "Assigned", render: (r) => r.assignedTo?.fullname || "Unassigned" },
                {
                  key: "status",
                  label: "Status",
                  sortable: true,
                  render: (r) => (
                    <select
                      value={r.status}
                      onChange={(e) => handleInlineStatus(r, e.target.value)}
                      className="rounded-lg border border-[#DCE5D8] bg-[#F7F9F7] px-2 py-1 text-xs font-medium text-[#15241C]"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  ),
                },
                {
                  key: "nextFollowUpAt",
                  label: "Next Follow-up",
                  sortable: true,
                  render: (r) => (
                    <span className="text-xs text-[#4A5D52]">
                      {r.nextFollowUpAt ? new Date(r.nextFollowUpAt).toLocaleDateString() : "—"}
                    </span>
                  ),
                },
                {
                  key: "actions",
                  label: "Actions",
                  render: (r) => (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Call & Log"
                        onClick={() => setCallLead(r)}
                        className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                      >
                        <Phone className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="View Details"
                        onClick={() => setDrawerLeadId(r._id)}
                        className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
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
        </>
      )}

      {/* Modals & Drawers */}
      <LeadCreateModal
        open={createOpen}
        admins={admins}
        onClose={() => setCreateOpen(false)}
        onCreated={refreshAll}
        toaster={toaster}
        router={router}
      />

      <LeadImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={refreshAll}
        toaster={toaster}
        router={router}
      />

      <LeadCallModal
        open={Boolean(callLead)}
        lead={callLead}
        onClose={() => setCallLead(null)}
        onSaved={refreshAll}
        toaster={toaster}
        router={router}
      />

      <BulkCallQueueModal
        open={bulkCallOpen}
        leads={selectedLeads}
        onClose={() => setBulkCallOpen(false)}
        onCompleted={() => {
          setSelectedIds([]);
          refreshAll();
        }}
        toaster={toaster}
        router={router}
      />

      <LeadDetailDrawer
        leadId={drawerLeadId}
        admins={admins}
        onClose={() => setDrawerLeadId(null)}
        onUpdated={refreshAll}
        onCallClick={(lead) => setCallLead(lead)}
        toaster={toaster}
        router={router}
      />

      <ConfirmationModal
        open={statusModal.open}
        title={`Mark ${statusModal.lead?.fullname || "lead"} as ${statusModal.nextStatus}?`}
        description="Please provide a reason for marking this lead as Lost or Not Interested."
        confirmLabel={`Confirm ${statusModal.nextStatus}`}
        confirmTone="danger"
        requireReason
        reasonLabel="Reason"
        onConfirm={handleStatusConfirm}
        onClose={() => setStatusModal({ open: false, lead: null, nextStatus: "" })}
      />
    </div>
  );
}

export default isAuth(LeadManagementPage);
