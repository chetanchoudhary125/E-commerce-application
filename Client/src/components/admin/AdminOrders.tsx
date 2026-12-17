import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "../../hooks/useDebounce";
import { useFeedback } from "../../hooks/useFeedback";
import { useFetch } from "../../hooks/useFetch";
import { adminService } from "../../services/adminService";
import type { AdminOrder } from "../../types/admin";
import type { OrderStatus } from "../../types/store";
import { formatPrice } from "../../utils/formatCurrency";
import { AdminAlert } from "./AdminAlert";
import { ConfirmDialog } from "./ConfirmDialog";
import { OrderDetailsDrawer } from "./OrderDetailsDrawer";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { Pagination } from "./Pagination";

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const VALID_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get("status");
  const statusFilter: OrderStatus | "" = VALID_STATUSES.includes(rawStatus as OrderStatus)
    ? (rawStatus as OrderStatus)
    : "";

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [pendingCancelOrder, setPendingCancelOrder] = useState<AdminOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { feedback, showSuccess, showError, clearFeedback } = useFeedback();

  const key = JSON.stringify({ page, statusFilter, debouncedSearch });
  const fetchOrders = useCallback(
    (signal: AbortSignal) =>
      adminService.getAllOrders(
        {
          page,
          limit: 15,
          status: statusFilter || undefined,
          search: debouncedSearch.trim() || undefined,
        },
        signal,
      ),
    [page, statusFilter, debouncedSearch],
  );

  const { data, isLoading, error, refetch } = useFetch(fetchOrders, key);

  function handleStatusFilterChange(nextStatus: OrderStatus | "") {
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (nextStatus) {
      next.set("status", nextStatus);
    } else {
      next.delete("status");
    }
    setSearchParams(next, { replace: true });
  }

  async function applyStatusChange(orderId: string, nextStatus: OrderStatus) {
    clearFeedback();
    setUpdatingId(orderId);
    try {
      const updated = await adminService.updateOrderStatus(orderId, nextStatus);
      showSuccess(`Order #${orderId.slice(-8)} updated to ${updated.status}.`);
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: updated.status } : null));
      }
      refetch();
    } catch (err) {
      showError(err);
    } finally {
      setUpdatingId(null);
      setPendingCancelOrder(null);
    }
  }

  function handleSelectTransition(order: AdminOrder, nextStatus: OrderStatus) {
    if (nextStatus === "CANCELLED") {
      setPendingCancelOrder(order);
      return;
    }
    void applyStatusChange(order.id, nextStatus);
  }

  const orders = data?.orders ?? [];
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
            placeholder="Search order ID, name, phone, email..."
            className="w-full max-w-sm rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
          />

          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value as OrderStatus | "")}
            className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/10"
          >
            <option value="">All statuses</option>
            {VALID_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs font-medium text-neutral-500">
          {isLoading ? "Loading..." : `${total} order${total === 1 ? "" : "s"}`}
        </p>
      </div>

      {feedback && (
        <AdminAlert type={feedback.type} text={feedback.text} onDismiss={clearFeedback} />
      )}
      {error && <AdminAlert type="err" text={error} />}

      {isLoading ? (
        <p className="py-12 text-center text-sm text-neutral-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-neutral-950">No orders found</p>
          <p className="mt-1 text-xs text-neutral-500">
            Try changing your search query or status filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-neutral-200/90 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 bg-neutral-50/80 text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {orders.map((order) => {
                const nextOptions = ALLOWED_TRANSITIONS[order.status];
                const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

                return (
                  <tr key={order.id} className="transition-colors hover:bg-neutral-50/80">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-semibold text-neutral-900">
                        #{order.id.slice(-8)}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-950">{order.user.name}</p>
                      <p className="text-xs text-neutral-500">{order.user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-600">
                      {itemCount} item{itemCount === 1 ? "" : "s"}
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="space-x-3 px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="cursor-pointer text-xs font-semibold text-neutral-800 hover:underline"
                      >
                        Details
                      </button>

                      {nextOptions.length > 0 && (
                        <select
                          disabled={updatingId === order.id}
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              handleSelectTransition(order, e.target.value as OrderStatus);
                            }
                          }}
                          className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold outline-none focus:border-neutral-950"
                        >
                          <option value="">Update status...</option>
                          {nextOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <OrderDetailsDrawer order={selectedOrder} onClose={() => setSelectedOrder(null)} />

      <ConfirmDialog
        isOpen={Boolean(pendingCancelOrder)}
        title="Cancel this order?"
        description={
          pendingCancelOrder
            ? `Cancelling order #${pendingCancelOrder.id.slice(-8)} will restore stock for all items and cannot be undone.`
            : ""
        }
        confirmLabel="Cancel order"
        tone="danger"
        isConfirming={Boolean(pendingCancelOrder && updatingId === pendingCancelOrder.id)}
        onConfirm={() => {
          if (pendingCancelOrder) {
            void applyStatusChange(pendingCancelOrder.id, "CANCELLED");
          }
        }}
        onCancel={() => setPendingCancelOrder(null)}
      />
    </div>
  );
}
