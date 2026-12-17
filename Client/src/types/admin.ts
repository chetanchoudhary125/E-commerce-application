import type { UserRole } from "./auth";
import type { Order, OrderStatus, ProductSort } from "./store";

export interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  statusCounts: Record<OrderStatus, number>;
}

export interface AdminOrder extends Order {
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AdminOrderListResponse {
  orders: AdminOrder[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface AdminUserListResponse {
  users: AdminUser[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminProductQuery {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
  inStock?: boolean;
  isActive?: boolean;
  sort?: ProductSort;
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number; // paise
  stock: number;
  images: string[];
  categoryId: string;
  isActive?: boolean;
}

export interface CategoryPayload {
  name: string;
  description?: string;
}
