import type { ReactNode } from "react";

interface AuthFormProps {
  title: string;
  subtitle: string;
  submitLabel: string;
  pendingLabel?: string;
  isPending: boolean;
  error: string | null;
  action: (formData: FormData) => void;
  footer: ReactNode;
  children: ReactNode;
}

export function AuthForm({
  title,
  subtitle,
  submitLabel,
  pendingLabel = "Please wait...",
  isPending,
  error,
  action,
  footer,
  children,
}: AuthFormProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
        </header>

        <form action={action} className="mt-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="space-y-4">{children}</div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full cursor-pointer rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? pendingLabel : submitLabel}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>
      </section>
    </main>
  );
}
