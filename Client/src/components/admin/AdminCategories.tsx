import { useCallback, useState, type SubmitEvent } from "react";
import { useFeedback } from "../../hooks/useFeedback";
import { useFetch } from "../../hooks/useFetch";
import { adminService } from "../../services/adminService";
import type { Category } from "../../types/store";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import { AdminAlert } from "./AdminAlert";
import { ConfirmDialog } from "./ConfirmDialog";

export function AdminCategories() {
  const fetchCategories = useCallback(
    (signal: AbortSignal) => adminService.getCategories(signal),
    [],
  );
  const { data, isLoading, error, refetch } = useFetch(fetchCategories, "admin-categories");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { feedback, showSuccess, showError, clearFeedback } = useFeedback();

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setFormError(null);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setFormError(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    clearFeedback();
    setIsSaving(true);

    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
      };
      if (editingId) {
        await adminService.updateCategory(editingId, payload);
        showSuccess(`Updated category "${payload.name}".`);
      } else {
        await adminService.createCategory(payload);
        showSuccess(`Created category "${payload.name}".`);
      }
      resetForm();
      refetch();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    clearFeedback();
    setIsDeleting(true);

    try {
      await adminService.deleteCategory(deleteTarget.id);
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      showSuccess(`Deleted category "${deleteTarget.name}".`);
      refetch();
    } catch (err) {
      showError(err);
    } finally {
      setDeleteTarget(null);
      setIsDeleting(false);
    }
  }

  const categories = data ?? [];

  return (
    <div className="space-y-5">
      {feedback && (
        <AdminAlert type={feedback.type} text={feedback.text} onDismiss={clearFeedback} />
      )}
      {error && <AdminAlert type="err" text={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 self-start rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-neutral-950">
            {editingId ? "Edit Category" : "New Category"}
          </h2>

          {formError && <AdminAlert type="err" text={formError} />}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">Name</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Description (optional)
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className="cursor-pointer rounded-full bg-neutral-950 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {isSaving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="cursor-pointer rounded-full border border-neutral-300 px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8">
          {isLoading ? (
            <p className="py-12 text-center text-sm text-neutral-500">Loading categories...</p>
          ) : categories.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-neutral-950">No categories yet</p>
              <p className="mt-1 text-xs text-neutral-500">
                Create your first category using the form on the left.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-neutral-200/90 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="transition-colors hover:bg-neutral-50/80">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-950">{cat.name}</p>
                        {cat.description && (
                          <p className="line-clamp-1 text-xs text-neutral-500">{cat.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-neutral-500">{cat.slug}</td>
                      <td className="space-x-3 px-4 py-3 text-right text-xs font-semibold whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="cursor-pointer text-neutral-800 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="cursor-pointer text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete category?"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? Categories that still have products assigned cannot be deleted.`
            : ""
        }
        confirmLabel="Delete category"
        tone="danger"
        isConfirming={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
