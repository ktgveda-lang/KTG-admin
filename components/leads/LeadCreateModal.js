import { useState } from "react";
import SideDrawer from "@/components/ui/SideDrawer";
import { Api } from "@/services/service";
import { LEAD_SOURCES, LEAD_STATUSES } from "./LeadConstants";

const INITIAL = {
  fullname: "",
  mobile: "",
  alternateMobile: "",
  email: "",
  address: "",
  city: "",
  state: "",
  interestedProduct: "",
  source: "Manual Entry",
  status: "New",
  assignedTo: "",
  notes: "",
};

const IN_MOBILE_RE = /^(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LeadCreateModal({ open, admins = [], onClose, onCreated, toaster, router }) {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const validate = () => {
    const next = {};
    if (!form.fullname.trim() || form.fullname.trim().length < 2) {
      next.fullname = "Enter customer full name (min 2 characters)";
    }
    if (!IN_MOBILE_RE.test(form.mobile.trim())) {
      next.mobile = "Enter a valid 10-digit Indian mobile number (e.g. +91 9876543210)";
    }
    if (form.alternateMobile.trim() && !IN_MOBILE_RE.test(form.alternateMobile.trim())) {
      next.alternateMobile = "Enter a valid 10-digit Indian mobile number";
    }
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) {
      next.email = "Enter a valid email address";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await Api("post", "leads", form, router);
      toaster?.({ type: "success", message: "Lead created successfully" });
      setForm(INITIAL);
      setErrors({});
      onCreated?.();
      onClose();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to create lead" });
    } finally {
      setSaving(false);
    }
  };

  const inputCls = (err) =>
    `mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#397A50] ${
      err ? "border-red-400" : "border-[#DCE5D8]"
    }`;

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title="Add New Lead"
      subtitle="Lead Management"
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Customer Name *</label>
            <input
              type="text"
              required
              value={form.fullname}
              onChange={(e) => setForm({ ...form, fullname: e.target.value })}
              placeholder="e.g. Rajesh Sharma"
              className={inputCls(errors.fullname)}
            />
            {errors.fullname && <p className="mt-1 text-xs text-red-600">{errors.fullname}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Mobile Number *</label>
            <input
              type="tel"
              required
              inputMode="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="+91 98765 43210"
              className={inputCls(errors.mobile)}
            />
            {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Alternate Mobile</label>
            <input
              type="tel"
              inputMode="tel"
              value={form.alternateMobile}
              onChange={(e) => setForm({ ...form, alternateMobile: e.target.value })}
              placeholder="+91 98111 22334"
              className={inputCls(errors.alternateMobile)}
            />
            {errors.alternateMobile && (
              <p className="mt-1 text-xs text-red-600">{errors.alternateMobile}</p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="e.g. rajesh@example.in"
              className={inputCls(errors.email)}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Jaipur"
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">State</label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="e.g. Rajasthan"
              className={inputCls(false)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g. 42, Vaishali Nagar, PIN 302021"
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Interested Product</label>
            <input
              type="text"
              value={form.interestedProduct}
              onChange={(e) => setForm({ ...form, interestedProduct: e.target.value })}
              placeholder="e.g. Jamun Beej Churna"
              className={inputCls(false)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Lead Source</label>
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              className={inputCls(false)}
            >
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Initial Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputCls(false)}
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Assigned Admin</label>
            <select
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
              className={inputCls(false)}
            >
              <option value="">Unassigned</option>
              {admins.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.fullname}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Add call notes, sugar level enquiry, or preferred delivery time..."
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] p-2.5 text-sm outline-none focus:border-[#397A50]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#174D32] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
          >
            {saving ? "Creating..." : "Create Lead"}
          </button>
        </div>
      </form>
    </SideDrawer>
  );
}
