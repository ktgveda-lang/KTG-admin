import { useState } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { ApiFormData } from "@/services/service";
import { CRM_IMPORT_FIELDS } from "./LeadConstants";

const guessColumn = (headers, fieldKey) => {
  const patterns = {
    fullname: /name|customer/i,
    mobile: /mobile|phone|contact|tel/i,
    alternateMobile: /alt|secondary/i,
    email: /mail/i,
    city: /city|town/i,
    state: /state|province/i,
    address: /address|street/i,
    interestedProduct: /product|interest|item/i,
    source: /source|channel|campaign/i,
    notes: /note|remark|comment/i,
  };
  const rx = patterns[fieldKey];
  return headers.find((h) => rx?.test(h)) || "";
};

export default function LeadImportModal({ open, onClose, onImported, toaster, router }) {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [headers, setHeaders] = useState([]);
  const [mapping, setMapping] = useState({});
  const [preview, setPreview] = useState(null);
  const [duplicateStrategy, setDuplicateStrategy] = useState("skip");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const resetAll = () => {
    setStep(1);
    setFile(null);
    setHeaders([]);
    setMapping({});
    setPreview(null);
    setResult(null);
    setDuplicateStrategy("skip");
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleFileSelect = async (selected) => {
    if (!selected) return;
    if (selected.size > 5 * 1024 * 1024) {
      toaster?.({ type: "error", message: "File exceeds 5MB limit" });
      return;
    }
    setFile(selected);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", selected);
      const res = await ApiFormData("post", "leads/import/preview", fd, router);
      const hdrs = res?.data?.headers || [];
      setHeaders(hdrs);
      const auto = {};
      CRM_IMPORT_FIELDS.forEach((f) => {
        auto[f.key] = guessColumn(hdrs, f.key);
      });
      setMapping(auto);
      setStep(2);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to read file" });
    } finally {
      setBusy(false);
    }
  };

  const handlePreviewValidation = async () => {
    if (!mapping.fullname || !mapping.mobile) {
      toaster?.({ type: "error", message: "Please map Customer Name and Mobile Number" });
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mapping", JSON.stringify(mapping));
      const res = await ApiFormData("post", "leads/import/preview", fd, router);
      setPreview(res?.data || null);
      setStep(3);
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to validate rows" });
    } finally {
      setBusy(false);
    }
  };

  const handleCommitImport = async () => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mapping", JSON.stringify(mapping));
      fd.append("duplicateStrategy", duplicateStrategy);
      const res = await ApiFormData("post", "leads/import/commit", fd, router);
      setResult(res?.data || null);
      setStep(5);
      onImported?.();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Import failed" });
    } finally {
      setBusy(false);
    }
  };

  const downloadErrorReport = () => {
    if (!result?.errors?.length) return;
    const rows = [["Row", "Mobile", "Reason"], ...result.errors.map((e) => [e.row, e.mobile, e.reason])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lead-import-errors.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E2E8E1] pb-3">
          <div>
            <h2 className="text-lg font-semibold text-[#174D32]">Import Leads (Excel / CSV)</h2>
            <p className="text-xs text-[#4A5D52]">Step {step} of 5</p>
          </div>
          <button type="button" onClick={handleClose} className="rounded-lg p-1 hover:bg-[#F7F9F7] cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 1 && (
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#397A50]/40 bg-[#F7F9F7] p-10 text-center cursor-pointer hover:bg-[#E9F1E5]/40">
            <Upload className="h-10 w-10 text-[#174D32]" />
            <p className="mt-3 text-sm font-semibold text-[#15241C]">
              {busy ? "Reading file..." : "Drop your Excel or CSV file here, or click to browse"}
            </p>
            <p className="mt-1 text-xs text-[#4A5D52]">Supported formats: .xlsx, .xls, .csv (Max 5 MB)</p>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
          </label>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-[#E9F1E5] px-4 py-2.5 text-xs font-medium text-[#174D32]">
              <FileSpreadsheet className="h-4 w-4" />
              <span>Selected: {file?.name}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CRM_IMPORT_FIELDS.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-[#4A5D52]">
                    {field.label} {field.required && <span className="text-red-600">*</span>}
                  </label>
                  <select
                    value={mapping[field.key] || ""}
                    onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                  >
                    <option value="">-- Skip --</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer">
                Back
              </button>
              <button type="button" disabled={busy} onClick={handlePreviewValidation} className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
                {busy ? "Validating..." : "Preview & Validate"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && preview && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="rounded-xl bg-[#F7F9F7] p-3">
                <p className="text-xs text-[#4A5D52]">Total Rows</p>
                <p className="text-lg font-bold text-[#15241C]">{preview.totalRows}</p>
              </div>
              <div className="rounded-xl bg-[#E9F1E5] p-3">
                <p className="text-xs text-[#174D32]">Valid</p>
                <p className="text-lg font-bold text-[#174D32]">{preview.validCount}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-xs text-amber-800">Duplicates</p>
                <p className="text-lg font-bold text-amber-800">{preview.duplicateCount}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-3">
                <p className="text-xs text-red-700">Invalid</p>
                <p className="text-lg font-bold text-red-700">{preview.invalidCount}</p>
              </div>
            </div>

            <div className="max-h-60 overflow-auto rounded-xl border border-[#E2E8E1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F9F7] text-[#4A5D52]">
                  <tr>
                    <th className="p-2.5">Row</th>
                    <th className="p-2.5">Name</th>
                    <th className="p-2.5">Mobile</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E1]">
                  {(preview.evaluatedRows || []).map((r) => (
                    <tr key={r.rowNumber}>
                      <td className="p-2.5">{r.rowNumber}</td>
                      <td className="p-2.5">{r.fullname || "—"}</td>
                      <td className="p-2.5 font-mono">{r.mobile || "—"}</td>
                      <td className="p-2.5">
                        {r.error ? (
                          <span className="text-red-600">{r.error}</span>
                        ) : r.isDuplicate ? (
                          <span className="text-amber-700">Duplicate</span>
                        ) : (
                          <span className="text-[#174D32] font-medium">Valid</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setStep(2)} className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer">
                Back
              </button>
              <button type="button" onClick={() => setStep(4)} className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
                Duplicate Options
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#15241C]">How should duplicate leads be handled?</p>
            <div className="space-y-2.5">
              {[
                { id: "skip", title: "Skip duplicates", desc: "Keep existing leads untouched and skip duplicate rows." },
                { id: "update", title: "Update existing leads", desc: "Update matching existing leads with mapped fields." },
                { id: "only_new", title: "Import only new leads", desc: "Insert only rows not found in the database." },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer ${
                    duplicateStrategy === opt.id ? "border-[#174D32] bg-[#E9F1E5]/40" : "border-[#E2E8E1]"
                  }`}
                >
                  <input
                    type="radio"
                    name="dupStrategy"
                    checked={duplicateStrategy === opt.id}
                    onChange={() => setDuplicateStrategy(opt.id)}
                    className="mt-1 accent-[#174D32]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#15241C]">{opt.title}</p>
                    <p className="text-xs text-[#4A5D52]">{opt.desc}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setStep(3)} className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer">
                Back
              </button>
              <button type="button" disabled={busy} onClick={handleCommitImport} className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
                {busy ? "Importing..." : "Start Import"}
              </button>
            </div>
          </div>
        )}

        {step === 5 && result && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-xl bg-[#E9F1E5] p-3">
                <p className="text-xs text-[#174D32]">Imported</p>
                <p className="text-xl font-bold text-[#174D32]">{result.importedCount}</p>
              </div>
              <div className="rounded-xl bg-sky-50 p-3">
                <p className="text-xs text-sky-800">Updated</p>
                <p className="text-xl font-bold text-sky-800">{result.updatedCount}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-xs text-amber-800">Skipped</p>
                <p className="text-xl font-bold text-amber-800">{result.skippedCount}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-3">
                <p className="text-xs text-red-700">Failed</p>
                <p className="text-xl font-bold text-red-700">{result.failedCount}</p>
              </div>
            </div>

            {result.errors?.length > 0 && (
              <button
                type="button"
                onClick={downloadErrorReport}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download Error Report ({result.errors.length} rows)
              </button>
            )}

            <div className="flex justify-end">
              <button type="button" onClick={handleClose} className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
