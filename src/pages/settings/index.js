import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Api } from "@/services/service";

function SettingsPage({ toaster }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    storeName: "KTG Veda",
    contactEmail: "",
    contactPhone: "",
    address: "",
  });

  useEffect(() => {
    Api("get", "settings", null, router)
      .then((res) => {
        const g = res?.data?.general || {};
        setForm({
          storeName: g.storeName || "KTG Veda",
          contactEmail: g.contactEmail || "",
          contactPhone: g.contactPhone || "",
          address: g.address || "",
        });
      })
      .catch((err) => toaster?.({ type: "error", message: err?.message || "Failed to load settings" }))
      .finally(() => setLoading(false));
  }, [router, toaster]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Api("put", "settings/general", form, router);
      toaster?.({ type: "success", message: "Store settings updated" });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update settings" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Breadcrumbs items={[{ label: "Settings" }]} />
        <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Store Settings</h1>
        <p className="text-sm text-[#4A5D52]">Configure KTG Veda contact and general storefront settings.</p>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-xl rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
      >
        {loading ? (
          <p className="text-sm text-[#4A5D52]">Loading settings...</p>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Store Name</label>
              <input
                type="text"
                value={form.storeName}
                onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Contact Email</label>
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Contact Phone</label>
              <input
                type="text"
                value={form.contactPhone}
                onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Address</label>
              <textarea
                rows={3}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default isAuth(SettingsPage);
