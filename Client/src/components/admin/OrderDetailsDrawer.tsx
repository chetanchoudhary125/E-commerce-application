import { createPortal } from "react-dom";
import { useDialog } from "../../hooks/useDialog";
import type { AdminOrder } from "../../types/admin";
import { formatPrice } from "../../utils/formatCurrency";
import { OrderStatusBadge } from "./OrderStatusBadge";

interface OrderDetailsDrawerProps {
  order: AdminOrder | null;
  onClose: () => void;
}

export function OrderDetailsDrawer({ order, onClose }: OrderDetailsDrawerProps) {
  useDialog(Boolean(order), onClose);

  if (!order) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-details-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onClick={onClose}
    >
      <aside
        className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-neutral-500">Order #{order.id}</p>
            <h3 id="order-details-title" className="mt-1 text-lg font-bold text-neutral-950">
              {order.user.name}
            </h3>
            <p className="text-xs text-neutral-500">{order.user.email}</p>
            <p className="mt-1 text-xs text-neutral-400">
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-semibold text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950"
          >
            Close
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-between rounded-2xl bg-neutral-50 px-4 py-3">
            <span className="text-xs font-semibold text-neutral-500 uppercase">Status</span>
            <OrderStatusBadge status={order.status} />
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Shipping Address
            </h4>
            <div className="mt-2 space-y-1 rounded-2xl border border-neutral-200 p-4 text-sm text-neutral-700">
              <p className="font-semibold text-neutral-950">{order.shippingName}</p>
              <p>{order.shippingPhone}</p>
              <p>{order.shippingLine1}</p>
              {order.shippingLine2 && <p>{order.shippingLine2}</p>}
              <p>
                {order.shippingCity}, {order.shippingState} {order.shippingPincode}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Items
            </h4>
            <ul className="mt-2 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">{item.product.name}</p>
                    <p className="text-xs text-neutral-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-neutral-950">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-neutral-200 pt-4 text-base font-bold text-neutral-950">
            <span>Order Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
