import { useSearchParams } from "react-router-dom";
import { AdminCategories } from "../components/admin/AdminCategories";
import { AdminOrders } from "../components/admin/AdminOrders";
import { AdminOverview } from "../components/admin/AdminOverview";
import { AdminProducts } from "../components/admin/AdminProducts";
import { AdminUsers } from "../components/admin/AdminUsers";

type AdminTab = "overview" | "products" | "categories" | "orders" | "users";

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "products", label: "Products" },
  { id: "categories", label: "Categories" },
  { id: "orders", label: "Orders" },
  { id: "users", label: "Users" },
];

function isAdminTab(value: string | null): value is AdminTab {
  return TABS.some((tab) => tab.id === value);
}

export function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get("tab");
  const activeTab: AdminTab = isAdminTab(rawTab) ? rawTab : "overview";

  function handleSelectTab(tab: AdminTab) {
    if (tab === "overview") {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  }

  return (
    <div className="animate-fade-up space-y-8 ">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage store inventory, categories, customer orders, and user roles.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleSelectTab(tab.id)}
            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-neutral-950 text-white"
                : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-950"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && <AdminOverview />}
      {activeTab === "products" && <AdminProducts />}
      {activeTab === "categories" && <AdminCategories />}
      {activeTab === "orders" && <AdminOrders />}
      {activeTab === "users" && <AdminUsers />}
    </div>
  );
}
