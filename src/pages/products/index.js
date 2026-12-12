import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, RefreshCw, Trash2, X } from "lucide-react";
import isAuth from "@/components/isAuth";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import FilterDropdown from "@/components/ui/FilterDropdown";
import Pagination from "@/components/ui/Pagination";
import ReusableDataTable from "@/components/ui/ReusableDataTable";
import SearchBar from "@/components/ui/SearchBar";
import SideDrawer from "@/components/ui/SideDrawer";
import StatusBadge from "@/components/ui/StatusBadge";
import { Api, ApiFormData } from "@/services/service";

const EMPTY_FORM = {
  name: "",
  productType: "Ayurvedic Formulation",
  description: "",
  price: "",
  compareAtPrice: "",
  stock: "0",
  weight: "",
  weightUnit: "g",
  countryOfOrigin: "India",
  status: "active",
  featured: false,
  ingredientsTitle: "Key Botanical Ingredients",
  ingredientCards: [{ title: "", text: "", icon: "" }],
  howToUseText: "",
  whatsInBoxText: "",
  storageInstructions: "",
  shelfLife: "",
  metaTitle: "",
  metaDescription: "",
};

function getMetafieldValue(metafields, key) {
  if (!Array.isArray(metafields)) return "";
  const found = metafields.find((m) => m?.key === key);
  return found?.value ? String(found.value) : "";
}

function ProductsPage({ toaster }) {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [existingImages, setExistingImages] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await Api("get", `products?${params.toString()}`, null, router);
      setProducts(Array.isArray(res?.data) ? res.data : res?.data?.products || []);
      setPagination(res?.pagination || { total: 0, totalPages: 1 });
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to load products" });
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, router, toaster]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 250);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setExistingImages([]);
    setImageFiles([]);
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setFormErrors({});
    setExistingImages(Array.isArray(p.images) ? p.images : []);
    setImageFiles([]);
    setForm({
      name: p.name || "",
      productType: p.productType || "Ayurvedic Formulation",
      description: p.description || "",
      price: String(p.price ?? ""),
      compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      stock: String(p.stock ?? 0),
      weight: p.weight ? String(p.weight) : "",
      weightUnit: p.weightUnit || "g",
      countryOfOrigin: p.countryOfOrigin || "India",
      status: p.status || "active",
      featured: Boolean(p.featured ?? p.isFeatured),
      ingredientsTitle: p.ingredientsTitle || "Key Botanical Ingredients",
      ingredientCards:
        Array.isArray(p.ingredientCards) && p.ingredientCards.length > 0
          ? p.ingredientCards.map((c) => ({
              title: c.title || "",
              text: c.text || "",
              icon: c.icon || "",
            }))
          : [{ title: "", text: "", icon: "" }],
      howToUseText: Array.isArray(p.howToUse) ? p.howToUse.join("\n") : "",
      whatsInBoxText: Array.isArray(p.whatsInBox) ? p.whatsInBox.join("\n") : "",
      storageInstructions: getMetafieldValue(p.metafields, "storage_instructions"),
      shelfLife: getMetafieldValue(p.metafields, "shelf_life"),
      metaTitle: p.seo?.metaTitle || "",
      metaDescription: p.seo?.metaDescription || "",
    });
    setFormOpen(true);
  };

  const handleIngredientChange = (idx, field, value) => {
    const next = [...form.ingredientCards];
    next[idx] = { ...next[idx], [field]: value };
    setForm({ ...form, ingredientCards: next });
  };

  const addIngredientRow = () => {
    setForm({
      ...form,
      ingredientCards: [...form.ingredientCards, { title: "", text: "", icon: "" }],
    });
  };

  const removeIngredientRow = (idx) => {
    const next = form.ingredientCards.filter((_, i) => i !== idx);
    setForm({
      ...form,
      ingredientCards: next.length ? next : [{ title: "", text: "", icon: "" }],
    });
  };

  const handleIngredientImageUpload = async (idx, file) => {
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await ApiFormData("post", "products/upload-media", fd, router);
      const url = res?.data?.url || res?.url || "";
      if (url) {
        handleIngredientChange(idx, "icon", url);
        toaster?.({ type: "success", message: "Ingredient image uploaded" });
      }
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Failed to upload ingredient image" });
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Product name is required (min 2 characters)";
    }
    if (!form.productType.trim()) {
      nextErrors.productType = "Product type is required";
    }
    const priceNum = Number(form.price);
    if (!form.price || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = "Enter a valid INR price greater than 0";
    }
    if (
      form.compareAtPrice !== "" &&
      (Number.isNaN(Number(form.compareAtPrice)) || Number(form.compareAtPrice) < 0)
    ) {
      nextErrors.compareAtPrice = "Compare price cannot be negative";
    }
    if (form.stock !== "" && (Number.isNaN(Number(form.stock)) || Number(form.stock) < 0)) {
      nextErrors.stock = "Stock cannot be negative";
    }
    if (!editing && imageFiles.length === 0) {
      nextErrors.images = "At least 1 product image is required";
    }
    if (editing && existingImages.length === 0 && imageFiles.length === 0) {
      nextErrors.images = "At least 1 product image is required";
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("productType", form.productType.trim());
      fd.append("description", form.description.trim());
      fd.append("price", String(Number(form.price) || 0));
      if (form.compareAtPrice !== "") {
        fd.append("compareAtPrice", String(Number(form.compareAtPrice) || 0));
      }
      fd.append("stock", String(Number(form.stock) || 0));
      if (form.weight !== "") {
        fd.append("weight", String(Number(form.weight) || 0));
        fd.append("weightUnit", form.weightUnit || "g");
      }
      if (form.countryOfOrigin.trim()) {
        fd.append("countryOfOrigin", form.countryOfOrigin.trim());
      }
      fd.append("status", form.status);
      fd.append("featured", String(form.featured));
      fd.append("physicalProduct", "false");

      fd.append("ingredientsTitle", form.ingredientsTitle.trim());
      const cleanIngredients = form.ingredientCards
        .map((c) => ({
          title: c.title.trim(),
          text: c.text.trim(),
          icon: (c.icon || "").trim(),
        }))
        .filter((c) => c.title || c.text);
      fd.append("ingredientCards", JSON.stringify(cleanIngredients));

      const howToUse = form.howToUseText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      fd.append("howToUse", JSON.stringify(howToUse));

      const whatsInBox = form.whatsInBoxText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      fd.append("whatsInBox", JSON.stringify(whatsInBox));

      const metafields = [];
      if (form.storageInstructions.trim()) {
        metafields.push({
          namespace: "custom",
          key: "storage_instructions",
          name: "Storage Instructions",
          type: "single_line_text",
          value: form.storageInstructions.trim(),
        });
      }
      if (form.shelfLife.trim()) {
        metafields.push({
          namespace: "custom",
          key: "shelf_life",
          name: "Shelf Life",
          type: "single_line_text",
          value: form.shelfLife.trim(),
        });
      }
      fd.append("metafields", JSON.stringify(metafields));

      fd.append(
        "seo",
        JSON.stringify({
          metaTitle: form.metaTitle.trim(),
          metaDescription: form.metaDescription.trim(),
        }),
      );

      if (editing) {
        fd.append("existingImages", JSON.stringify(existingImages));
      }
      for (const file of imageFiles) {
        fd.append("images", file);
      }

      if (editing) {
        await ApiFormData("put", `products/${editing._id}`, fd, router);
        toaster?.({ type: "success", message: "Product updated" });
      } else {
        await ApiFormData("post", "products", fd, router);
        toaster?.({ type: "success", message: "Product created" });
      }
      setFormOpen(false);
      loadProducts();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not save product" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await Api("delete", `products/${deleteTarget._id}`, null, router);
      toaster?.({ type: "success", message: "Product deleted" });
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toaster?.({ type: "error", message: err?.message || "Could not delete product" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: "Products" }]} />
          <h1 className="mt-1.5 text-2xl font-bold text-[#174D32]">Products</h1>
          <p className="text-sm text-[#4A5D52]">
            Manage Ayurvedic formulations, ingredients, usage steps, stock, and SEO metadata.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadProducts}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5D8] bg-white px-3.5 py-2 text-sm font-medium cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#113B26] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white p-4 shadow-xs flex flex-col sm:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search products..."
          className="flex-1"
        />
        <FilterDropdown
          label="Status"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: "", label: "All Statuses" },
            { value: "active", label: "Active" },
            { value: "draft", label: "Draft" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </div>

      <div className="rounded-2xl border border-[#E2E8E1] bg-white shadow-xs overflow-hidden">
        <ReusableDataTable
          loading={loading}
          data={products}
          emptyTitle="No products found"
          emptyDescription="Add your first Ayurvedic formulation to get started."
          columns={[
            {
              key: "name",
              label: "Product",
              render: (r) => <span className="font-semibold text-[#174D32]">{r.name}</span>,
            },
            {
              key: "price",
              label: "Price",
              render: (r) => `₹${Number(r.price || 0).toLocaleString("en-IN")}`,
            },
            { key: "stock", label: "Stock", render: (r) => r.stock ?? 0 },
            {
              key: "featured",
              label: "Featured",
              render: (r) => (r.featured || r.isFeatured ? "Yes" : "No"),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => <StatusBadge status={r.status || "active"} />,
            },
            {
              key: "actions",
              label: "Actions",
              render: (r) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="rounded-lg p-1.5 text-[#174D32] hover:bg-[#E9F1E5] cursor-pointer"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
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
          total={pagination.total || products.length}
          limit={limit}
          onPageChange={setPage}
          onLimitChange={setLimit}
        />
      </div>

      <SideDrawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Edit Product" : "Add New Product"}
        subtitle="Catalog & Detail Page Management"
        size="lg"
      >
        <form onSubmit={handleSave} noValidate className="space-y-5">
          {/* Basic Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Jamun Beej Churna"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#397A50] ${
                  formErrors.name ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.name && <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Product Type *
              </label>
              <input
                type="text"
                required
                value={form.productType}
                onChange={(e) => setForm({ ...form, productType: e.target.value })}
                placeholder="e.g. Ayurvedic Churna"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[#397A50] ${
                  formErrors.productType ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.productType && (
                <p className="mt-1 text-xs text-red-600">{formErrors.productType}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Ayurvedic formulation overview..."
              className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm outline-none focus:border-[#397A50]"
            />
          </div>

          {/* Pricing & Inventory */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Price (₹) *</label>
              <input
                type="number"
                min="1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 399"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                  formErrors.price ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.price && <p className="mt-1 text-xs text-red-600">{formErrors.price}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Compare Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                placeholder="e.g. 499"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                  formErrors.compareAtPrice ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.compareAtPrice && (
                <p className="mt-1 text-xs text-red-600">{formErrors.compareAtPrice}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Stock</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="e.g. 100"
                className={`mt-1 w-full rounded-xl border px-3 py-2 text-sm ${
                  formErrors.stock ? "border-red-400" : "border-[#DCE5D8]"
                }`}
              />
              {formErrors.stock && <p className="mt-1 text-xs text-red-600">{formErrors.stock}</p>}
            </div>
          </div>

          {/* Weight, Origin, Status, Featured */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Net Weight</label>
              <input
                type="number"
                min="0"
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="e.g. 100"
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Unit</label>
              <select
                value={form.weightUnit}
                onChange={(e) => setForm({ ...form, weightUnit: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              >
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="oz">oz</option>
                <option value="lb">lb</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Origin</label>
              <input
                type="text"
                value={form.countryOfOrigin}
                onChange={(e) => setForm({ ...form, countryOfOrigin: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-[#174D32] cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="accent-[#174D32]"
            />
            Show as Featured Product on Homepage
          </label>

          {/* Images */}
          <div className="space-y-2 border-t border-[#E2E8E1] pt-4">
            <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
              Product Images *
            </label>
            {existingImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {existingImages.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative h-16 w-16 rounded-lg overflow-hidden border border-[#DCE5D8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setExistingImages(existingImages.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 right-0.5 rounded-full bg-black/60 p-0.5 text-white cursor-pointer"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
              className="w-full text-xs text-[#4A5D52]"
            />
            {formErrors.images && <p className="text-xs text-red-600">{formErrors.images}</p>}
          </div>

          {/* Ingredients */}
          <div className="space-y-3 border-t border-[#E2E8E1] pt-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Verified Botanical Ingredients
              </label>
              <button
                type="button"
                onClick={addIngredientRow}
                className="text-xs font-semibold text-[#174D32] hover:underline cursor-pointer"
              >
                + Add Ingredient
              </button>
            </div>
            <input
              type="text"
              value={form.ingredientsTitle}
              onChange={(e) => setForm({ ...form, ingredientsTitle: e.target.value })}
              placeholder="Section title (e.g. Key Botanical Ingredients)"
              className="w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
            />
            <p className="text-[11px] text-[#4A5D52]">
              Tip: Add 3 ingredients per product (6 total across your 2 products) with images for the homepage Natural Ingredients section.
            </p>
            {form.ingredientCards.map((card, idx) => (
              <div key={idx} className="rounded-xl border border-[#E2E8E1] p-3 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => handleIngredientChange(idx, "title", e.target.value)}
                    placeholder="Herb / Seed name"
                    className="sm:col-span-4 rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={card.text}
                    onChange={(e) => handleIngredientChange(idx, "text", e.target.value)}
                    placeholder="Short botanical description"
                    className="sm:col-span-7 rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(idx)}
                    className="sm:col-span-1 rounded-lg p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Remove ingredient"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {card.icon && (
                    <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-[#DCE5D8] shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={card.icon} alt={card.title || "Ingredient"} className="h-full w-full object-cover" />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleIngredientImageUpload(idx, e.target.files?.[0])}
                    className="text-xs text-[#4A5D52]"
                  />
                  {card.icon && (
                    <button
                      type="button"
                      onClick={() => handleIngredientChange(idx, "icon", "")}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Remove Image
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Usage & Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E2E8E1] pt-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                How to Use (one step per line)
              </label>
              <textarea
                rows={3}
                value={form.howToUseText}
                onChange={(e) => setForm({ ...form, howToUseText: e.target.value })}
                placeholder={"Take 1 teaspoon with lukewarm water\nUse once daily after meals"}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Highlights / In the Box (one per line)
              </label>
              <textarea
                rows={3}
                value={form.whatsInBoxText}
                onChange={(e) => setForm({ ...form, whatsInBoxText: e.target.value })}
                placeholder={"100g Sealed Glass Jar\nMeasuring Spoon Included"}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Storage & Shelf Life */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Storage Instructions
              </label>
              <input
                type="text"
                value={form.storageInstructions}
                onChange={(e) => setForm({ ...form, storageInstructions: e.target.value })}
                placeholder="Store in a cool, dry place away from sunlight"
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                Shelf Life
              </label>
              <input
                type="text"
                value={form.shelfLife}
                onChange={(e) => setForm({ ...form, shelfLife: e.target.value })}
                placeholder="e.g. 24 months from packaging"
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* SEO */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-[#E2E8E1] pt-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                SEO Meta Title
              </label>
              <input
                type="text"
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#4A5D52]">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[#DCE5D8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-[#DCE5D8] px-4 py-2 text-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#174D32] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </SideDrawer>

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name || "product"}?`}
        description="This action permanently removes the product from the catalog."
        confirmLabel="Delete"
        confirmTone="danger"
        loading={saving}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default isAuth(ProductsPage);
