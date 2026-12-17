import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 text-neutral-950">
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 sm:gap-8">
            <Link
              to="/admin"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-neutral-950"
            >
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-neutral-950" />
              <span>SHOPLY</span>
              <span className="rounded-full bg-neutral-950 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">
                Admin
              </span>
            </Link>

            <nav className="flex items-center gap-6">
              <NavLink
                to="/admin"
                end
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive ? "text-neutral-950" : "text-neutral-500 hover:text-neutral-950"
                  }`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/admin/profile"
                className={({ isActive }) =>
                  `text-sm font-medium transition ${
                    isActive ? "text-neutral-950" : "text-neutral-500 hover:text-neutral-950"
                  }`
                }
              >
                Profile
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-5">
            <span className="hidden text-sm font-medium text-neutral-600 sm:inline">
              {user?.name}
            </span>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="cursor-pointer rounded-full border border-neutral-200 px-4 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-neutral-950 hover:text-neutral-950"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
