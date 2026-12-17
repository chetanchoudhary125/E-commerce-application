import { useState, type SubmitEvent } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "../../hooks/useDialog";
import { adminService } from "../../services/adminService";
import type { Category, Product } from "../../types/store";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { AdminAlert } from "./AdminAlert";

const PG_INT_MAX = 2_147_483_647;

interface ProductFormDrawerProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function ProductFormDrawer({
  product,
  categories,
  onClose,
  onSaved,
}: ProductFormDrawerProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [priceRupees, setPriceRupees] = useState(product ? String(product.price / 100) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "10");
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? categories[0]?.id ?? "");
  const [imagesText, setImagesText] = useState(product ? product.images.join("\n") : "");
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useDialog(true, onClose, isSaving);

  const previewUrls = imagesText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((url) => url.startsWith("http://") || url.startsWith("https://"))
    .slice(0, 4);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsedPricePaise = Math.round(Number(priceRupees) * 100);
    const parsedStock = Number(stock);

    if (!Number.isFinite(parsedPricePaise) || parsedPricePaise <= 0 || parsedPricePaise > PG_INT_MAX) {
      setError("Enter a valid positive price.");
      return;
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0 || parsedStock > PG_INT_MAX) {
      setError("Stock must be a whole number (0 or greater).");
      return;
    }

    const images = imagesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (images.length > 10) {
      setError("Maximum 10 image URLs allowed.");
      return;
    }

    setIsSaving(true);
    try {
      const trimmedName = name.trim();
      if (product) {
        await adminService.updateProduct(product.id, {
          name: trimmedName,
          description: description.trim(),
          price: parsedPricePaise,
          stock: parsedStock,
          categoryId,
          images,
          isActive,
        });
        onSaved(`Updated "${trimmedName}".`);
      } else {
        await adminService.createProduct({
          name: trimmedName,
          description: description.trim(),
          price: parsedPricePaise,
          stock: parsedStock,
          categoryId,
          images,
        });
        onSaved(`Created "${trimmedName}".`);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <aside
        className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
              Inventory
            </p>
            <h2 id="product-drawer-title" className="text-xl font-bold text-neutral-950">
              {isEditing ? "Edit Product" : "Add Product"}
            </h2>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="cursor-pointer rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950 disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && <AdminAlert type="err" text={error} onDismiss={() => setError(null)} />}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Product Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={200}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Category
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
                Price (₹)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Stock</label>
              <input
                type="number"
                min="0"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Image URLs (one per line, max 10)
            </label>
            <textarea
              rows={3}
              placeholder="https://..."
              value={imagesText}
              onChange={(e) => setImagesText(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
            {previewUrls.length > 0 && (
              <div className="mt-2 flex gap-2">
                {previewUrls.map((url) => (
                  <img
                    key={url}
                    src={url}
                    alt=""
                    className="h-12 w-12 rounded-lg border border-neutral-200 bg-neutral-100 object-cover"
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Description
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
          </div>

          {isEditing && (
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-neutral-950"
              />
              <span>Active (visible in storefront)</span>
            </label>
          )}

          <div className="flex justify-end gap-2.5 border-t border-neutral-200 pt-5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="cursor-pointer rounded-full border border-neutral-300 px-5 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="cursor-pointer rounded-full bg-neutral-950 px-6 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Create Product"}
            </button>
          </div>
        </form>
      </aside>
    </div>,
    document.body,
  );
}
