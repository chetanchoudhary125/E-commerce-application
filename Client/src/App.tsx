import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./hooks/useAuth";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";

function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50">
      <p className="text-sm font-medium text-neutral-500">Loading...</p>
    </div>
  );
}

function StorefrontPlaceholder({ title }: { title: string }) {
  const { user, logout } = useAuth();

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-3xl border border-neutral-200 bg-white p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">
              Storefront Route Ready
            </p>
            <h1 className="mt-1 text-2xl font-bold text-neutral-950">{title}</h1>
            <p className="mt-1 text-sm text-neutral-500">
              {user
                ? `Signed in as ${user.name} (${user.email})`
                : "Browsing as guest. Replace this placeholder with your UI."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="cursor-pointer rounded-full bg-neutral-950 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-neutral-300 px-4 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-neutral-950 px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function StorefrontRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullPageLoader />;
  if (user?.role === "ADMIN") return <Navigate to="/admin" replace />;
  return <Outlet />;
}

function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
  return <Outlet />;
}

function AdminRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return user.role === "ADMIN" ? <AdminLayout /> : <Navigate to="/" replace />;
}

function PublicOnlyRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Outlet />;

  const defaultRoute = user.role === "ADMIN" ? "/admin" : "/";
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const target =
    user.role === "ADMIN"
      ? from?.startsWith("/admin")
        ? from
        : "/admin"
      : from && !from.startsWith("/admin")
        ? from
        : defaultRoute;

  return <Navigate to={target} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Auth-only routes (guests only) */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Storefront routes (guests & customers only; admins go to /admin) */}
          <Route element={<StorefrontRoute />}>
            <Route path="/" element={<StorefrontPlaceholder title="Home Page" />} />
            <Route path="/products" element={<StorefrontPlaceholder title="Products Page" />} />
            <Route
              path="/products/:slug"
              element={<StorefrontPlaceholder title="Product Detail Page" />}
            />
            <Route
              path="/categories/:slug"
              element={<StorefrontPlaceholder title="Category Page" />}
            />

            {/* Protected customer routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/cart" element={<StorefrontPlaceholder title="Cart Page" />} />
              <Route
                path="/wishlist"
                element={<StorefrontPlaceholder title="Wishlist Page" />}
              />
              <Route
                path="/checkout"
                element={<StorefrontPlaceholder title="Checkout Page" />}
              />
              <Route path="/orders" element={<StorefrontPlaceholder title="Orders Page" />} />
              <Route
                path="/orders/:orderId"
                element={<StorefrontPlaceholder title="Order Detail Page" />}
              />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Admin-only panel */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
