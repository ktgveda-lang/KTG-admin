import ReusableDataTable from "@/components/ui/ReusableDataTable";

export default function ImportHistoryTab({ loading, importHistory }) {
  return (
    <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
      <ReusableDataTable
        loading={loading}
        data={importHistory}
        emptyTitle="No import history yet"
        emptyDescription="Imported Excel and CSV batches will appear here."
        columns={[
          {
            key: "fileName",
            label: "File Name",
            render: (r) => <span className="font-medium">{r.fileName}</span>,
          },
          {
            key: "createdAt",
            label: "Import Date",
            render: (r) => new Date(r.createdAt).toLocaleString(),
          },
          {
            key: "importedBy",
            label: "Imported By",
            render: (r) => r.importedBy?.fullname || "Admin",
          },
          { key: "totalRows", label: "Total" },
          {
            key: "successfulRows",
            label: "Imported",
            render: (r) => <span className="font-semibold text-[#174D32]">{r.successfulRows}</span>,
          },
          { key: "duplicateRows", label: "Duplicates" },
          {
            key: "failedRows",
            label: "Failed",
            render: (r) => <span className="text-red-600">{r.failedRows}</span>,
          },
        ]}
      />
    </div>
  );
}
