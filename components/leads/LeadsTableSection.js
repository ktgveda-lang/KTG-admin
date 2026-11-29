import { Eye, Phone } from "lucide-react";
import DatePicker from "@/components/ui/DatePicker";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import { LEAD_SOURCES, LEAD_STATUSES } from "./LeadConstants";

export default function LeadsTableSection({
  activeTab,
  leads,
  loading,
  page,
  limit,
  pagination,
  search,
  statusFilter,
  sourceFilter,
  assignedFilter,
  dateFrom,
  admins,
  selectedIds,
  sortBy,
  sortOrder,
  onSearchChange,
  onStatusFilterChange,
  onSourceFilterChange,
  onAssignedFilterChange,
  onDateFromChange,
  onSort,
  onToggleSelect,
  onToggleSelectAll,
  onInlineStatus,
  onOpenDrawer,
  onCallLead,
  onPageChange,
  onLimitChange,
}) {
  return (
    <>
      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <SearchBar
          value={search}
          onChange={onSearchChange}
          placeholder="Search name, phone, email..."
          className="lg:col-span-2"
        />
        {activeTab === "all" && (
          <FilterDropdown
            label="Status"
            value={statusFilter}
            onChange={onStatusFilterChange}
            options={[
              { value: "", label: "All Statuses" },
              ...LEAD_STATUSES.map((s) => ({ value: s, label: s })),
            ]}
          />
        )}
        <FilterDropdown
          label="Source"
          value={sourceFilter}
          onChange={onSourceFilterChange}
          options={[
            { value: "", label: "All Sources" },
            ...LEAD_SOURCES.map((s) => ({ value: s, label: s })),
          ]}
        />
        <FilterDropdown
          label="Assigned Admin"
          value={assignedFilter}
          onChange={onAssignedFilterChange}
          options={[
            { value: "", label: "All Admins" },
            { value: "unassigned", label: "Unassigned" },
            ...admins.map((a) => ({ value: a._id, label: a.fullname })),
          ]}
        />
        <DatePicker
          ariaLabel="From date"
          placeholder="From date"
          value={dateFrom}
          onChange={onDateFromChange}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={leads}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={onSort}
          emptyTitle="No leads found"
          emptyDescription="Add a lead manually or import an Excel/CSV sheet to get started."
          columns={[
            {
              key: "select",
              label: (
                <input
                  type="checkbox"
                  checked={leads.length > 0 && selectedIds.length === leads.length}
                  onChange={onToggleSelectAll}
                  className="accent-[#174D32]"
                />
              ),
              render: (r) => (
                <input
                  type="checkbox"
                  checked={selectedIds.includes(r._id)}
                  onChange={() => onToggleSelect(r._id)}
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
                  onClick={() => onOpenDrawer(r._id)}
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
                <FilterDropdown
                  size="sm"
                  label="Lead Status"
                  value={r.status}
                  onChange={(val) => onInlineStatus(r, val)}
                  options={LEAD_STATUSES.map((s) => ({ value: s, label: s }))}
                />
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
                    onClick={() => onCallLead(r)}
                    className="rounded-lg p-1.5 text-[#397A50] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Phone className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    title="View Details"
                    onClick={() => onOpenDrawer(r._id)}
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
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      </div>
    </>
  );
}
