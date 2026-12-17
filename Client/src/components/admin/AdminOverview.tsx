import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useFetch } from "../../hooks/useFetch";
import { adminService } from "../../services/adminService";
import type { OrderStatus } from "../../types/store";
import { formatPrice } from "../../utils/formatCurrency";
import { AdminAlert } from "./AdminAlert";
import { OrderStatusBadge } from "./OrderStatusBadge";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminOverview() {
  const navigate = useNavigate();
  const fetchStats = useCallback(
    (signal: AbortSignal) => adminService.getOrderStats(signal),
    [],
  );
  const { data: stats, isLoading, error, refetch } = useFetch(fetchStats, "admin-order-stats");

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white"
          />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return <AdminAlert type="err" text={error ?? "Unable to load stats"} />;
  }

  const activePipeline =
    stats.statusCounts.PENDING + stats.statusCounts.CONFIRMED + stats.statusCounts.SHIPPED;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Total Revenue
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
            {formatPrice(stats.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Excludes cancelled orders</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
            {stats.totalOrders}
          </p>
          <p className="mt-1 text-xs text-neutral-500">All-time store orders</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Active Pipeline
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-neutral-950">
            {activePipeline}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Pending, confirmed, or shipped</p>
        </div>

        <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs">
          <p className="text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
            Delivered
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-700">
            {stats.statusCounts.DELIVERED}
          </p>
          <p className="mt-1 text-xs text-neutral-500">Completed deliveries</p>
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-neutral-950">Orders by Status</h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Click any status to inspect those orders.
            </p>
          </div>
          <button
            type="button"
            onClick={refetch}
            className="cursor-pointer rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {ORDER_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => navigate(`/admin?tab=orders&status=${status}`)}
              className="cursor-pointer rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 text-left transition hover:border-neutral-950 hover:bg-white"
            >
              <OrderStatusBadge status={status} />
              <p className="mt-3 text-2xl font-bold text-neutral-950">
                {stats.statusCounts[status]}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
