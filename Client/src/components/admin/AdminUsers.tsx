import { useCallback, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { useFeedback } from "../../hooks/useFeedback";
import { useFetch } from "../../hooks/useFetch";
import { adminService } from "../../services/adminService";
import type { AdminUser } from "../../types/admin";
import type { UserRole } from "../../types/auth";
import { AdminAlert } from "./AdminAlert";
import { ConfirmDialog } from "./ConfirmDialog";
import { Pagination } from "./Pagination";

type PendingUserAction =
  | { kind: "status"; user: AdminUser; nextActive: boolean }
  | { kind: "role"; user: AdminUser; nextRole: UserRole };

export function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [page, setPage] = useState(1);

  const [pendingAction, setPendingAction] = useState<PendingUserAction | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const { feedback, showSuccess, showError, clearFeedback } = useFeedback();

  const key = JSON.stringify({ page, roleFilter, debouncedSearch });
  const fetchUsers = useCallback(
    (signal: AbortSignal) =>
      adminService.getAllUsers(
        {
          page,
          limit: 15,
          role: roleFilter || undefined,
          search: debouncedSearch.trim() || undefined,
        },
        signal,
      ),
    [page, roleFilter, debouncedSearch],
  );
  const { data, isLoading, error, refetch } = useFetch(fetchUsers, key);

  async function handleConfirmAction() {
    if (!pendingAction) return;
    clearFeedback();
    setIsApplying(true);

    try {
      if (pendingAction.kind === "status") {
        await adminService.updateUserStatus(pendingAction.user.id, pendingAction.nextActive);
        showSuccess(
          `${pendingAction.user.name} is now ${
            pendingAction.nextActive ? "Active" : "Inactive"
          }.`,
        );
      } else {
        await adminService.updateUserRole(pendingAction.user.id, pendingAction.nextRole);
        showSuccess(`${pendingAction.user.name}'s role updated to ${pendingAction.nextRole}.`);
      }
      refetch();
    } catch (err) {
      showError(err);
    } finally {
      setPendingAction(null);
      setIsApplying(false);
    }
  }

  const users = data?.users ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, data?.totalPages ?? 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className="w-full max-w-xs rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
          />

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as UserRole | "");
              setPage(1);
            }}
            className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="">All roles</option>
            <option value="CUSTOMER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        <p className="text-xs font-medium text-neutral-500">
          {isLoading ? "Loading..." : `${total} user${total === 1 ? "" : "s"}`}
        </p>
      </div>

      {feedback && (
        <AdminAlert type={feedback.type} text={feedback.text} onDismiss={clearFeedback} />
      )}
      {error && <AdminAlert type="err" text={error} />}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-neutral-500">Loading users...</p>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-neutral-950">No users found</p>
          <p className="mt-1 text-xs text-neutral-500">Try adjusting your search or role filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-200/90 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {users.map((u) => {
                const isSelf = currentUser?.id === u.id;
                const initial = u.name.trim().charAt(0).toUpperCase() || "?";

                return (
                  <tr key={u.id} className="transition-colors hover:bg-neutral-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-neutral-700">
                          {initial}
                        </span>
                        <div>
                          <p className="font-semibold text-neutral-950">
                            {u.name}{" "}
                            {isSelf && <span className="text-xs text-neutral-400">(You)</span>}
                          </p>
                          <p className="text-xs text-neutral-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.role === "ADMIN"
                            ? "bg-neutral-950 text-white"
                            : "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            : "bg-neutral-100 text-neutral-500 ring-neutral-500/20"
                        }`}
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="space-x-3 px-4 py-3 text-right text-xs font-semibold whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          setPendingAction({
                            kind: "role",
                            user: u,
                            nextRole: u.role === "ADMIN" ? "CUSTOMER" : "ADMIN",
                          })
                        }
                        className="cursor-pointer text-neutral-800 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {u.role === "ADMIN" ? "Make Customer" : "Make Admin"}
                      </button>
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() =>
                          setPendingAction({
                            kind: "status",
                            user: u,
                            nextActive: !u.isActive,
                          })
                        }
                        className="cursor-pointer text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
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

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        title={
          pendingAction?.kind === "status"
            ? `${pendingAction.nextActive ? "Activate" : "Deactivate"} user?`
            : "Change user role?"
        }
        description={
          pendingAction?.kind === "status"
            ? `${pendingAction.user.name} (${pendingAction.user.email}) will ${
                pendingAction.nextActive ? "regain" : "immediately lose"
              } access to their account.`
            : pendingAction
              ? `Change ${pendingAction.user.name}'s role from ${pendingAction.user.role} to ${pendingAction.nextRole}?`
              : ""
        }
        confirmLabel={
          pendingAction?.kind === "status"
            ? pendingAction.nextActive
              ? "Activate"
              : "Deactivate"
            : "Update role"
        }
        tone={
          pendingAction?.kind === "status" && !pendingAction.nextActive ? "danger" : "default"
        }
        isConfirming={isApplying}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
