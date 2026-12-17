import { useCallback, useState } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import { useFeedback } from "../../hooks/useFeedback";
import { useFetch } from "../../hooks/useFetch";
import { adminService } from "../../services/adminService";
import type { Product } from "../../types/store";
import { formatPrice } from "../../utils/formatCurrency";
import { AdminAlert } from "./AdminAlert";
import { ConfirmDialog } from "./ConfirmDialog";
import { Pagination } from "./Pagination";
import { ProductFormDrawer } from "./ProductFormDrawer";

function ProductThumbnail({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-100 text-[10px] font-semibold text-neutral-400">
        IMG
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-lg border border-neutral-200 bg-neutral-100 object-cover"
    />
  );
}

export function AdminProducts() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");
  const [stockFilter, setStockFilter] = useState<"" | "in" | "out">("");
  const [page, setPage] = useState(1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { feedback, showSuccess, showInfo, showError, clearFeedback } = useFeedback();

  const fetchCategories = useCallback(
    (signal: AbortSignal) => adminService.getCategories(signal),
    [],
  );
  const { data: categoriesData } = useFetch(fetchCategories, "admin-categories-select");
  const categories = categoriesData ?? [];

  const queryKey = JSON.stringify({
    page,
    debouncedSearch,
    categoryFilter,
    statusFilter,
    stockFilter,
  });

  const fetchProducts = useCallback(
    (signal: AbortSignal) =>
      adminService.getAdminProducts(
        {
          page,
          limit: 15,
          search: debouncedSearch.trim() || undefined,
          categoryId: categoryFilter || undefined,
          isActive: statusFilter === "" ? undefined : statusFilter === "active",
          inStock: stockFilter === "" ? undefined : stockFilter === "in",
        },
        signal,
      ),
    [page, debouncedSearch, categoryFilter, statusFilter, stockFilter],
  );
  const { data, isLoading, error, refetch } = useFetch(fetchProducts, queryKey);

  const products = data?.products ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  function openCreateDrawer() {
    clearFeedback();
    if (categories.length === 0) {
      showError("Please create at least one category before adding a product.");
      return;
    }
    setEditingProduct(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(product: Product) {
    clearFeedback();
    setEditingProduct(product);
    setDrawerOpen(true);
  }

  async function handleToggleActive(product: Product) {
    clearFeedback();
    setBusyProductId(product.id);
    try {
      const nextState = !product.isActive;
      await adminService.updateProduct(product.id, { isActive: nextState });
      showSuccess(`"${product.name}" is now ${nextState ? "Active" : "Inactive"}.`);
      refetch();
    } catch (err) {
      showError(err);
    } finally {
      setBusyProductId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    clearFeedback();
    setIsDeleting(true);

    try {
      const result = await adminService.deleteProduct(deleteTarget.id);
      if (editingProduct?.id === deleteTarget.id) {
        setDrawerOpen(false);
        setEditingProduct(null);
      }

      if (result.softDeleted) {
        showInfo(result.message);
      } else {
        showSuccess(result.message);
      }

      if (!result.softDeleted && products.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        refetch();
      }
    } catch (err) {
      showError(err);
    } finally {
      setDeleteTarget(null);
      setIsDeleting(false);
    }
  }

  const hasFilters = Boolean(search || categoryFilter || statusFilter || stockFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-500">
          {isLoading ? "Loading products..." : `${total} product${total === 1 ? "" : "s"}`}
        </p>

        <button
          type="button"
          onClick={openCreateDrawer}
          className="cursor-pointer rounded-full bg-neutral-950 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 active:scale-95"
        >
          + Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search products..."
          className="rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
        />

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "" | "active" | "inactive");
            setPage(1);
          }}
          className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
        >
          <option value="">All statuses</option>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
        </select>

        <div className="flex gap-2">
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value as "" | "in" | "out");
              setPage(1);
            }}
            className="flex-1 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="">All stock</option>
            <option value="in">In stock</option>
            <option value="out">Out of stock</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("");
                setStatusFilter("");
                setStockFilter("");
                setPage(1);
              }}
              className="cursor-pointer rounded-xl border border-neutral-300 px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <AdminAlert type={feedback.type} text={feedback.text} onDismiss={clearFeedback} />
      )}
      {error && <AdminAlert type="err" text={error} />}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-neutral-500">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-neutral-950">No products match these filters</p>
          <p className="mt-1 text-xs text-neutral-500">
            Try clearing filters or add a new product.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-200/90 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {products.map((product) => {
                const isBusy = busyProductId === product.id;

                return (
                  <tr key={product.id} className="transition-colors hover:bg-neutral-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ProductThumbnail src={product.images[0]} alt={product.name} />
                        <div>
                          <p className="font-semibold text-neutral-950">{product.name}</p>
                          <p className="font-mono text-[11px] text-neutral-400">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{product.category.name}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(product.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          product.stock === 0 ? "font-semibold text-red-600" : "text-neutral-800"
                        }
                      >
                        {product.stock === 0 ? "Out of stock" : product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                          product.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : "bg-neutral-100 text-neutral-500 ring-neutral-500/20"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="space-x-3 px-4 py-3 text-right text-xs font-semibold whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditDrawer(product)}
                        className="cursor-pointer text-neutral-800 hover:underline disabled:opacity-40"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleActive(product)}
                        className="cursor-pointer text-amber-700 hover:underline disabled:opacity-40"
                      >
                        {product.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setDeleteTarget(product)}
                        className="cursor-pointer text-red-600 hover:underline disabled:opacity-40"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {drawerOpen && (
        <ProductFormDrawer
          key={editingProduct?.id ?? "create"}
          product={editingProduct}
          categories={categories}
          onClose={() => setDrawerOpen(false)}
          onSaved={(msg) => {
            setDrawerOpen(false);
            setEditingProduct(null);
            showSuccess(msg);
            refetch();
          }}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete product?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? Products with existing orders will be marked inactive to preserve order history; otherwise it will be permanently deleted.`
            : ""
        }
        confirmLabel="Delete product"
        tone="danger"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
