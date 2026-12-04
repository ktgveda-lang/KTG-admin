import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Api } from "@/services/service";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s-]{10,16}$/;

function isValidHttpUrl(val) {
  try {
    const u = new URL(val);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function SettingsPage({ toaster }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPayment, setSavingPayment] = useState(false);
  const [contactErrors, setContactErrors] = useState({});
  const [paymentErrors, setPaymentErrors] = useState({});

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

  const [paymentForm, setPaymentForm] = useState({
    razorpayEnabled: false,
    razorpayKeyId: "",
    razorpayKeySecret: "",
    codEnabled: true,
    minimumOrderAmount: 0,
  });

  useEffect(() => {
    Api("get", "settings", null, router)
      .then((res) => {
        const g = res?.data?.general || {};
        const p = res?.data?.payment || {};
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
        setPaymentForm({
          razorpayEnabled: Boolean(p.razorpayEnabled),
          razorpayKeyId: p.razorpayKeyId || "",
          razorpayKeySecret: p.razorpayKeySecret || "",
          codEnabled: p.codEnabled !== false,
          minimumOrderAmount: Number(p.minimumOrderAmount) || 0,
        });
      })
      .catch((err) => toaster?.({ type: "error", message: err?.message || "Failed to load settings" }))
      .finally(() => setLoading(false));
  }, [router, toaster]);

  const validateContact = () => {
    const errs = {};
    if (!form.storeName.trim() || form.storeName.trim().length < 2) {
      errs.storeName = "Store name must be at least 2 characters.";
    }
    if (form.contactEmail.trim() && !EMAIL_RE.test(form.contactEmail.trim())) {
      errs.contactEmail = "Enter a valid email address (e.g. care@ktgveda.com).";
    }
    if (form.contactPhone.trim() && !PHONE_RE.test(form.contactPhone.trim())) {
      errs.contactPhone = "Enter a valid phone number (10–15 digits).";
    }
    if (form.whatsappNumber.trim() && !PHONE_RE.test(form.whatsappNumber.trim())) {
      errs.whatsappNumber = "Enter a valid WhatsApp number (10–15 digits).";
    }
    if (form.instagram.trim() && !isValidHttpUrl(form.instagram.trim())) {
      errs.instagram = "Enter a valid URL starting with https:// or http://.";
    }
    if (form.facebook.trim() && !isValidHttpUrl(form.facebook.trim())) {
      errs.facebook = "Enter a valid URL starting with https:// or http://.";
    }
    if (form.youtube.trim() && !isValidHttpUrl(form.youtube.trim())) {
      errs.youtube = "Enter a valid URL starting with https:// or http://.";
    }
    setContactErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validatePayment = () => {
    const errs = {};
    const keyId = paymentForm.razorpayKeyId.trim();
    const keySecret = paymentForm.razorpayKeySecret.trim();
    const minOrder = Number(paymentForm.minimumOrderAmount);

    if (paymentForm.razorpayEnabled) {
      if (!keyId) {
        errs.razorpayKeyId = "Razorpay Key ID is required when Razorpay is enabled.";
      } else if (!/^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId)) {
        errs.razorpayKeyId = "Key ID should start with rzp_test_ or rzp_live_.";
      }

      if (!keySecret) {
        errs.razorpayKeySecret = "Razorpay Key Secret is required when Razorpay is enabled.";
      } else if (keySecret !== "••••••••" && keySecret.length < 8) {
        errs.razorpayKeySecret = "Razorpay Key Secret looks too short.";
      }
    }

    if (Number.isNaN(minOrder) || minOrder < 0) {
      errs.minimumOrderAmount = "Minimum order amount must be 0 or greater.";
    }

    setPaymentErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePaymentSave = async (e) => {
    e.preventDefault();
    if (!validatePayment()) {
      toaster?.({ type: "error", message: "Please fix the highlighted payment fields." });
      return;
    }
    setSavingPayment(true);
    try {
      await Api(
        "put",
        "settings/payment",
        {
          razorpayEnabled: paymentForm.razorpayEnabled,
          razorpayKeyId: paymentForm.razorpayKeyId.trim(),
          razorpayKeySecret: paymentForm.razorpayKeySecret.trim(),
          codEnabled: paymentForm.codEnabled,
          minimumOrderAmount: Number(paymentForm.minimumOrderAmount) || 0,
        },
        router,
      );
      toaster?.({ type: "success", message: "Razorpay & payment settings updated" });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not update payment settings" });
    } finally {
      setSavingPayment(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateContact()) {
      toaster?.({ type: "error", message: "Please fix the highlighted store settings." });
      return;
    }
    setSaving(true);
    try {
      await Api(
        "put",
        "settings/general",
        {
          storeName: form.storeName.trim(),
          contactEmail: form.contactEmail.trim(),
          contactPhone: form.contactPhone.trim(),
          whatsappNumber: form.whatsappNumber.trim(),
          businessHours: form.businessHours.trim(),
          address: form.address.trim(),
          socialLinks: {
            instagram: form.instagram.trim(),
            facebook: form.facebook.trim(),
            youtube: form.youtube.trim(),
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

  const inputClass = (hasError) =>
    `mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none transition ${
      hasError
        ? "border-red-500 focus:border-red-600"
        : "border-[#DCE5D8] focus:border-[#174D32]"
    }`;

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
        noValidate
        onSubmit={handleSave}
        className="max-w-2xl rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
      >
        {loading ? (
          <p className="text-sm text-[#4A5D52]">Loading settings...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Store Name *
                </label>
                <input
                  type="text"
                  value={form.storeName}
                  onChange={(e) => {
                    setForm({ ...form, storeName: e.target.value });
                    if (contactErrors.storeName) setContactErrors({ ...contactErrors, storeName: "" });
                  }}
                  className={inputClass(contactErrors.storeName)}
                />
                {contactErrors.storeName && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.storeName}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => {
                    setForm({ ...form, contactEmail: e.target.value });
                    if (contactErrors.contactEmail) setContactErrors({ ...contactErrors, contactEmail: "" });
                  }}
                  placeholder="care@ktgveda.com"
                  className={inputClass(contactErrors.contactEmail)}
                />
                {contactErrors.contactEmail && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.contactEmail}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={form.contactPhone}
                  onChange={(e) => {
                    setForm({ ...form, contactPhone: e.target.value });
                    if (contactErrors.contactPhone) setContactErrors({ ...contactErrors, contactPhone: "" });
                  }}
                  placeholder="+91 98765 43210"
                  className={inputClass(contactErrors.contactPhone)}
                />
                {contactErrors.contactPhone && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.contactPhone}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => {
                    setForm({ ...form, whatsappNumber: e.target.value });
                    if (contactErrors.whatsappNumber) setContactErrors({ ...contactErrors, whatsappNumber: "" });
                  }}
                  placeholder="+91 98765 43210"
                  className={inputClass(contactErrors.whatsappNumber)}
                />
                {contactErrors.whatsappNumber && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.whatsappNumber}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Business Hours
              </label>
              <input
                type="text"
                value={form.businessHours}
                onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
                placeholder="Mon – Sat, 9:30 AM – 6:30 PM IST"
                className={inputClass(false)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Office Address
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputClass(false)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8E1]">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={form.instagram}
                  onChange={(e) => {
                    setForm({ ...form, instagram: e.target.value });
                    if (contactErrors.instagram) setContactErrors({ ...contactErrors, instagram: "" });
                  }}
                  placeholder="https://instagram.com/..."
                  className={inputClass(contactErrors.instagram)}
                />
                {contactErrors.instagram && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.instagram}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={form.facebook}
                  onChange={(e) => {
                    setForm({ ...form, facebook: e.target.value });
                    if (contactErrors.facebook) setContactErrors({ ...contactErrors, facebook: "" });
                  }}
                  placeholder="https://facebook.com/..."
                  className={inputClass(contactErrors.facebook)}
                />
                {contactErrors.facebook && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.facebook}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  YouTube URL
                </label>
                <input
                  type="url"
                  value={form.youtube}
                  onChange={(e) => {
                    setForm({ ...form, youtube: e.target.value });
                    if (contactErrors.youtube) setContactErrors({ ...contactErrors, youtube: "" });
                  }}
                  placeholder="https://youtube.com/..."
                  className={inputClass(contactErrors.youtube)}
                />
                {contactErrors.youtube && (
                  <p className="mt-1 text-xs text-red-600">{contactErrors.youtube}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#113B26] disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Saving..." : "Save Contact Settings"}
            </button>
          </>
        )}
      </form>

      {/* Razorpay & Payment Settings (India) */}
      <form
        noValidate
        onSubmit={handlePaymentSave}
        className="max-w-2xl rounded-2xl border border-[#E2E8E1] bg-white p-6 shadow-xs space-y-4"
      >
        <div>
          <h2 className="text-lg font-bold text-[#174D32]">Payment &amp; Razorpay Settings (India)</h2>
          <p className="text-xs text-[#4A5D52]">
            Configure Razorpay (UPI, Cards, NetBanking, Wallets) and Cash on Delivery for your storefront.
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-[#4A5D52]">Loading payment settings...</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm font-medium text-[#174D32] cursor-pointer">
                <input
                  type="checkbox"
                  checked={paymentForm.razorpayEnabled}
                  onChange={(e) => {
                    setPaymentForm({ ...paymentForm, razorpayEnabled: e.target.checked });
                    setPaymentErrors({});
                  }}
                  className="accent-[#174D32]"
                />
                Enable Razorpay Checkout
              </label>

              <label className="flex items-center gap-2 text-sm font-medium text-[#174D32] cursor-pointer">
                <input
                  type="checkbox"
                  checked={paymentForm.codEnabled}
                  onChange={(e) =>
                    setPaymentForm({ ...paymentForm, codEnabled: e.target.checked })
                  }
                  className="accent-[#174D32]"
                />
                Enable Cash on Delivery (COD)
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Razorpay Key ID {paymentForm.razorpayEnabled ? "*" : ""}
                </label>
                <input
                  type="text"
                  value={paymentForm.razorpayKeyId}
                  onChange={(e) => {
                    setPaymentForm({ ...paymentForm, razorpayKeyId: e.target.value });
                    if (paymentErrors.razorpayKeyId) setPaymentErrors({ ...paymentErrors, razorpayKeyId: "" });
                  }}
                  placeholder="rzp_live_... or rzp_test_..."
                  className={inputClass(paymentErrors.razorpayKeyId)}
                />
                {paymentErrors.razorpayKeyId && (
                  <p className="mt-1 text-xs text-red-600">{paymentErrors.razorpayKeyId}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                  Razorpay Key Secret {paymentForm.razorpayEnabled ? "*" : ""}
                </label>
                <input
                  type="password"
                  value={paymentForm.razorpayKeySecret}
                  onChange={(e) => {
                    setPaymentForm({ ...paymentForm, razorpayKeySecret: e.target.value });
                    if (paymentErrors.razorpayKeySecret) setPaymentErrors({ ...paymentErrors, razorpayKeySecret: "" });
                  }}
                  placeholder="••••••••"
                  className={inputClass(paymentErrors.razorpayKeySecret)}
                />
                {paymentErrors.razorpayKeySecret && (
                  <p className="mt-1 text-xs text-red-600">{paymentErrors.razorpayKeySecret}</p>
                )}
              </div>
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Minimum Order Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={paymentForm.minimumOrderAmount}
                onChange={(e) => {
                  setPaymentForm({ ...paymentForm, minimumOrderAmount: e.target.value });
                  if (paymentErrors.minimumOrderAmount) setPaymentErrors({ ...paymentErrors, minimumOrderAmount: "" });
                }}
                className={inputClass(paymentErrors.minimumOrderAmount)}
              />
              {paymentErrors.minimumOrderAmount && (
                <p className="mt-1 text-xs text-red-600">{paymentErrors.minimumOrderAmount}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingPayment}
              className="rounded-xl bg-[#174D32] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#113B26] disabled:opacity-60 cursor-pointer"
            >
              {savingPayment ? "Saving..." : "Save Payment Settings"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default isAuth(SettingsPage);
