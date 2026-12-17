import axiosInstance from "../config/axiosInstance";
import type {
  AdminOrderListResponse,
  AdminProductQuery,
  AdminUser,
  AdminUserListResponse,
  CategoryPayload,
  OrderStats,
  ProductPayload,
} from "../types/admin";
import type { UserRole } from "../types/auth";
import type { Category, Order, OrderStatus, Product, ProductListResponse } from "../types/store";

export const adminService = {
  // Stats & Orders
  async getOrderStats(signal?: AbortSignal): Promise<OrderStats> {
    const { data } = await axiosInstance.get<{ success: boolean; stats: OrderStats }>(
      "/admin/orders/stats",
      { signal },
    );
    return data.stats;
  },

  async getAllOrders(
    params: { page?: number; limit?: number; status?: OrderStatus; search?: string } = {},
    signal?: AbortSignal,
  ): Promise<AdminOrderListResponse> {
    const { data } = await axiosInstance.get<{ success: boolean } & AdminOrderListResponse>(
      "/admin/orders/all",
      { params, signal },
    );
    return {
      orders: data.orders,
      total: data.total,
      page: data.page,
      totalPages: data.totalPages,
    };
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    const { data } = await axiosInstance.patch<{ success: boolean; order: Order }>(
      `/admin/orders/${orderId}/status`,
      { status },
    );
    return data.order;
  },

  // Products
  async getAdminProducts(
    params: AdminProductQuery = {},
    signal?: AbortSignal,
  ): Promise<ProductListResponse> {
    const { data } = await axiosInstance.get<{ success: boolean } & ProductListResponse>(
      "/admin/products",
      {
        params: {
          ...params,
          inStock: params.inStock === undefined ? undefined : String(params.inStock),
          isActive: params.isActive === undefined ? undefined : String(params.isActive),
        },
        signal,
      },
    );
    return {
      products: data.products,
      total: data.total,
      page: data.page,
      totalPages: data.totalPages,
    };
  },

  async createProduct(payload: ProductPayload): Promise<Product> {
    const { data } = await axiosInstance.post<{ success: boolean; product: Product }>(
      "/admin/products",
      payload,
    );
    return data.product;
  },

  async updateProduct(id: string, payload: Partial<ProductPayload>): Promise<Product> {
    const { data } = await axiosInstance.put<{ success: boolean; product: Product }>(
      `/admin/products/${id}`,
      payload,
    );
    return data.product;
  },

  async deleteProduct(id: string): Promise<{ softDeleted: boolean; message: string }> {
    const { data } = await axiosInstance.delete<{
      success: boolean;
      softDeleted: boolean;
      message: string;
    }>(`/admin/products/${id}`);
    return { softDeleted: data.softDeleted, message: data.message };
  },

  // Categories
  async getCategories(signal?: AbortSignal): Promise<Category[]> {
    const { data } = await axiosInstance.get<{ success: boolean; categories: Category[] }>(
      "/categories",
      { signal },
    );
    return data.categories;
  },

  async createCategory(payload: CategoryPayload): Promise<Category> {
    const { data } = await axiosInstance.post<{ success: boolean; category: Category }>(
      "/admin/categories",
      payload,
    );
    return data.category;
  },

  async updateCategory(id: string, payload: Partial<CategoryPayload>): Promise<Category> {
    const { data } = await axiosInstance.put<{ success: boolean; category: Category }>(
      `/admin/categories/${id}`,
      payload,
    );
    return data.category;
  },

  async deleteCategory(id: string): Promise<void> {
    await axiosInstance.delete(`/admin/categories/${id}`);
  },

  // Users
  async getAllUsers(
    params: { page?: number; limit?: number; search?: string; role?: UserRole } = {},
    signal?: AbortSignal,
  ): Promise<AdminUserListResponse> {
    const { data } = await axiosInstance.get<{ success: boolean } & AdminUserListResponse>(
      "/admin/users",
      { params, signal },
    );
    return {
      users: data.users,
      total: data.total,
      page: data.page,
      totalPages: data.totalPages,
    };
  },

  async updateUserStatus(id: string, isActive: boolean): Promise<AdminUser> {
    const { data } = await axiosInstance.patch<{ success: boolean; user: AdminUser }>(
      `/admin/users/${id}/status`,
      { isActive },
    );
    return data.user;
  },

  async updateUserRole(id: string, role: UserRole): Promise<AdminUser> {
    const { data } = await axiosInstance.patch<{ success: boolean; user: AdminUser }>(
      `/admin/users/${id}/role`,
      { role },
    );
    return data.user;
  },
};
