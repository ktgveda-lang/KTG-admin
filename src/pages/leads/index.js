import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Download, Phone, Plus, RefreshCw, Upload } from "lucide-react";
import isAuth from "@/components/isAuth";
import BulkCallQueueModal from "@/components/leads/BulkCallQueueModal";
import FollowUpsTab from "@/components/leads/FollowUpsTab";
import ImportHistoryTab from "@/components/leads/ImportHistoryTab";
import LeadCallModal from "@/components/leads/LeadCallModal";
import { LEAD_STATUSES } from "@/components/leads/LeadConstants";
import LeadCreateModal from "@/components/leads/LeadCreateModal";
import LeadDetailDrawer from "@/components/leads/LeadDetailDrawer";
import LeadImportModal from "@/components/leads/LeadImportModal";
import LeadsTableSection from "@/components/leads/LeadsTableSection";
import LeadStatsBar from "@/components/leads/LeadStatsBar";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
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
    const [sortBy, setSortBy] = useState("createdAt");
    const [sortOrder, setSortOrder] = useState("desc");
    const [followUpFilter, setFollowUpFilter] = useState("all");
    const [followUps, setFollowUps] = useState([]);
    const [importHistory, setImportHistory] = useState([]);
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
            setStats(res?.data?.data || res?.data || null);
        }
        catch { }
        finally {
            setStatsLoading(false);
        }
    }, [router]);
    const loadTabData = useCallback(async () => {
        setLoading(true);
        try {
            if (activeTab === "followups") {
                const res = await Api("get", `leads/follow-ups?filter=${followUpFilter}`, null, router);
                setFollowUps(Array.isArray(res?.data) ? res.data : res?.data?.data || []);
            }
            else if (activeTab === "history") {
                const res = await Api("get", "leads/import/history", null, router);
                setImportHistory(Array.isArray(res?.data) ? res.data : res?.data?.data || []);
            }
            else {
                const tabObj = TABS.find((t) => t.id === activeTab);
                const effectiveStatus = tabObj?.status || statusFilter;
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(limit),
                    sortBy,
                    sortOrder,
                });
                if (search.trim())
                    params.set("search", search.trim());
                if (effectiveStatus)
                    params.set("status", effectiveStatus);
                if (sourceFilter)
                    params.set("source", sourceFilter);
                if (assignedFilter)
                    params.set("assignedTo", assignedFilter);
                if (dateFrom)
                    params.set("dateFrom", dateFrom);
                const res = await Api("get", `leads?${params.toString()}`, null, router);
                const payload = res?.data?.data !== undefined ? res.data : res;
                setLeads(Array.isArray(payload?.data) ? payload.data : []);
                setPagination(payload?.pagination || { total: 0, totalPages: 1 });
            }
        }
        catch (err) {
            toaster?.({ type: "error", message: err?.message || "Failed to load lead data" });
        }
        finally {
            setLoading(false);
        }
    }, [activeTab, followUpFilter, page, limit, sortBy, sortOrder, search, statusFilter, sourceFilter, assignedFilter, dateFrom, router, toaster]);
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
        if (sortBy === colKey)
            setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
        else {
            setSortBy(colKey);
            setSortOrder("asc");
        }
        setPage(1);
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
        }
        catch (err) {
            toaster?.({ type: "error", message: err?.message || "Could not update status" });
        }
    };
    const handleStatusConfirm = async (reason) => {
        if (!statusModal.lead)
            return;
        try {
            await Api("put", `leads/${statusModal.lead._id}/status`, { status: statusModal.nextStatus, reason }, router);
            toaster?.({ type: "success", message: `Updated status to ${statusModal.nextStatus}` });
            setStatusModal({ open: false, lead: null, nextStatus: "" });
            refreshAll();
        }
        catch (err) {
            toaster?.({ type: "error", message: err?.message || "Could not update status" });
        }
    };
    const handleBulkAction = async (payload) => {
        try {
            const res = await Api("post", "leads/bulk", { ids: selectedIds, ...payload }, router);
            toaster?.({ type: "success", message: res?.message || "Bulk update applied" });
            setSelectedIds([]);
            refreshAll();
        }
        catch (err) {
            toaster?.({ type: "error", message: err?.message || "Bulk action failed" });
        }
    };
    const handleExport = async () => {
        try {
            const token = localStorage.getItem("token") || "";
            const base = (process.env.NEXT_PUBLIC_API_URL || "https://ktg-backend.onrender.com").replace(/\/+$/, "");
            const params = new URLSearchParams();
            if (selectedIds.length)
                params.set("ids", selectedIds.join(","));
            if (search.trim())
                params.set("search", search.trim());
            if (statusFilter)
                params.set("status", statusFilter);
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
        }
        catch {
            toaster?.({ type: "error", message: "Export failed" });
        }
    };
    const handleMarkFollowUp = async (lead, nextStatus) => {
        const latest = lead.followUps?.[0];
        if (!latest?._id)
            return;
        try {
            await Api("put", `leads/${lead._id}/follow-ups/${latest._id}`, { status: nextStatus }, router);
            toaster?.({ type: "success", message: `Follow-up marked as ${nextStatus}` });
            refreshAll();
        }
        catch (err) {
            toaster?.({ type: "error", message: err?.message || "Failed to update follow-up" });
        }
    };
    const admins = stats?.admins || [];
    const selectedLeads = leads.filter((l) => selectedIds.includes(l._id));
    return (<div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Lead Management" }]}/>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#174D32]">Lead Management CRM</h1>
          <p className="text-sm text-[#4A5D52]">Track enquiries, import bulk sheets, manage follow-ups, and convert leads.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={refreshAll} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer">
            <RefreshCw className="h-4 w-4"/> Refresh
          </button>
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer">
            <Download className="h-4 w-4"/> Export
          </button>
          <button type="button" onClick={() => setImportOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#174D32] bg-[#E9F1E5] px-4 py-2 text-sm font-semibold text-[#174D32] cursor-pointer">
            <Upload className="h-4 w-4"/> Import Excel / CSV
          </button>
          <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer">
            <Plus className="h-4 w-4"/> Add New Lead
          </button>
        </div>
      </div>

      <LeadStatsBar stats={stats} loading={statsLoading}/>

      <div className="flex flex-wrap gap-2 border-b border-[#E2E8E1] pb-2">
        {TABS.map((tab) => (<button key={tab.id} type="button" onClick={() => {
                setActiveTab(tab.id);
                setSelectedIds([]);
                setPage(1);
            }} className={`rounded-xl px-4 py-2 text-sm font-medium transition cursor-pointer ${activeTab === tab.id ? "bg-[#174D32] text-white" : "text-[#4A5D52] hover:bg-[#E9F1E5] hover:text-[#174D32]"}`}>
            {tab.label}
          </button>))}
      </div>

      {selectedIds.length > 0 && activeTab !== "followups" && activeTab !== "history" && (<div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#397A50]/30 bg-[#E9F1E5] px-4 py-3">
          <span className="text-sm font-semibold text-[#174D32]">{selectedIds.length} lead(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown size="sm" label="Bulk Change Status" value="" onChange={(val) => val && handleBulkAction({ action: "status", status: val })} options={[{ value: "", label: "Bulk Change Status..." }, ...LEAD_STATUSES.map((s) => ({ value: s, label: s }))]}/>
            <FilterDropdown size="sm" label="Bulk Assign Admin" value="" onChange={(val) => val && handleBulkAction({ action: "assign", assignedTo: val === "unassign" ? null : val })} options={[{ value: "", label: "Bulk Assign Admin..." }, { value: "unassign", label: "Unassign" }, ...admins.map((a) => ({ value: a._id, label: a.fullname }))]}/>
            <button type="button" onClick={() => setBulkCallOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#397A50] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer">
              <Phone className="h-3.5 w-3.5"/> Bulk Call Queue
            </button>
          </div>
        </div>)}

      {activeTab === "followups" ? (<FollowUpsTab stats={stats} loading={loading} followUps={followUps} followUpFilter={followUpFilter} onFilterChange={setFollowUpFilter} onCallClick={setCallLead} onMarkFollowUp={handleMarkFollowUp}/>) : activeTab === "history" ? (<ImportHistoryTab loading={loading} importHistory={importHistory}/>) : (<LeadsTableSection activeTab={activeTab} leads={leads} loading={loading} page={page} limit={limit} pagination={pagination} search={search} statusFilter={statusFilter} sourceFilter={sourceFilter} assignedFilter={assignedFilter} dateFrom={dateFrom} admins={admins} selectedIds={selectedIds} sortBy={sortBy} sortOrder={sortOrder} onSearchChange={(v) => { setSearch(v); setPage(1); }} onStatusFilterChange={(v) => { setStatusFilter(v); setPage(1); }} onSourceFilterChange={(v) => { setSourceFilter(v); setPage(1); }} onAssignedFilterChange={(v) => { setAssignedFilter(v); setPage(1); }} onDateFromChange={(v) => { setDateFrom(v); setPage(1); }} onSort={handleSort} onToggleSelect={(id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))} onToggleSelectAll={() => setSelectedIds(selectedIds.length === leads.length ? [] : leads.map((l) => l._id))} onInlineStatus={handleInlineStatus} onOpenDrawer={setDrawerLeadId} onCallLead={setCallLead} onPageChange={setPage} onLimitChange={(n) => { setLimit(n); setPage(1); }}/>)}

      <LeadCreateModal open={createOpen} admins={admins} onClose={() => setCreateOpen(false)} onCreated={refreshAll} toaster={toaster} router={router}/>
      <LeadImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={refreshAll} toaster={toaster} router={router}/>
      <LeadCallModal open={Boolean(callLead)} lead={callLead} onClose={() => setCallLead(null)} onSaved={refreshAll} toaster={toaster} router={router}/>
      <BulkCallQueueModal open={bulkCallOpen} leads={selectedLeads} onClose={() => setBulkCallOpen(false)} onCompleted={() => { setSelectedIds([]); refreshAll(); }} toaster={toaster} router={router}/>
      <LeadDetailDrawer leadId={drawerLeadId} admins={admins} onClose={() => setDrawerLeadId(null)} onUpdated={refreshAll} onCallClick={setCallLead} toaster={toaster} router={router}/>
      <ConfirmationModal open={statusModal.open} title={`Mark ${statusModal.lead?.fullname || "lead"} as ${statusModal.nextStatus}?`} description="Please provide a reason for marking this lead as Lost or Not Interested." confirmLabel={`Confirm ${statusModal.nextStatus}`} confirmTone="danger" requireReason reasonLabel="Reason" onConfirm={handleStatusConfirm} onClose={() => setStatusModal({ open: false, lead: null, nextStatus: "" })}/>
    </div>);
}
export default isAuth(LeadManagementPage);
