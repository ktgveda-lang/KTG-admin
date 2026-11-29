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
    whatsappNumber: "",
    businessHours: "",
    address: "",
    instagram: "",
    facebook: "",
    youtube: "",
  });

  useEffect(() => {
    Api("get", "settings", null, router)
      .then((res) => {
        const g = res?.data?.general || {};
        setForm({
          storeName: g.storeName || "KTG Veda",
          contactEmail: g.contactEmail || "",
          contactPhone: g.contactPhone || "",
          whatsappNumber: g.whatsappNumber || "",
          businessHours: g.businessHours || "",
          address: g.address || "",
          instagram: g.socialLinks?.instagram || "",
          facebook: g.socialLinks?.facebook || "",
          youtube: g.socialLinks?.youtube || "",
        });
      })
      .catch((err) => toaster?.({ type: "error", message: err?.message || "Failed to load settings" }))
      .finally(() => setLoading(false));
  }, [router, toaster]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Api(
        "put",
        "settings/general",
        {
          storeName: form.storeName,
          contactEmail: form.contactEmail,
          contactPhone: form.contactPhone,
          whatsappNumber: form.whatsappNumber,
          businessHours: form.businessHours,
          address: form.address,
          socialLinks: {
            instagram: form.instagram,
            facebook: form.facebook,
            youtube: form.youtube,
          },
        },
        router,
      );
      toaster?.({ type: "success", message: "Contact & store settings updated" });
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
        <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Contact &amp; Store Settings</h1>
        <p className="text-sm text-[#4A5D52]">
          Changes saved here automatically appear on the public KTG Veda Contact Us page.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="max-w-2xl rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
      >
        {loading ? (
          <p className="text-sm text-[#4A5D52]">Loading settings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  placeholder="care@ktgveda.com"
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Contact Phone</label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">WhatsApp Number</label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Business Hours</label>
              <input
                type="text"
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                placeholder="Mon – Sat, 9:30 AM – 6:30 PM IST"
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Office Address</label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8E1]">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Instagram URL</label>
                <input
                  type="url"
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Facebook URL</label>
                <input
                  type="url"
                  value={form.facebook}
                  onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">YouTube URL</label>
                <input
                  type="url"
                  value={form.youtube}
                  onChange={(e) => setForm({ ...form, youtube: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Contact Settings"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default isAuth(SettingsPage);
