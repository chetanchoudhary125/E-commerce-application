import type { ReactNode, SubmitEventHandler } from "react";
import { Link } from "react-router-dom";

interface AuthFormProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  pendingLabel?: string;
  isSubmitting: boolean;
  error: string | null;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthForm({
  title,
  subtitle,
  submitLabel,
  pendingLabel = "Please wait...",
  isSubmitting,
  error,
  onSubmit,
  footer,
  children,
}: AuthFormProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-10">
      <section className="animate-fade-up w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-7 shadow-sm sm:p-9">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-neutral-950 uppercase"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-neutral-950" />
          <span>SHOPLY</span>
        </Link>

        <header className="mt-6">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">{subtitle}</p>
        </header>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="space-y-4">{children}</div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full cursor-pointer rounded-full bg-neutral-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? pendingLabel : submitLabel}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-neutral-600">{footer}</div>
      </section>
    </main>
  );
}
