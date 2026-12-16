import { useActionState, useId } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthForm } from "../components/AuthForm";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../utils/getAuthErrorMessage";

interface LoginActionState {
  error: string | null;
  email: string;
}

const INITIAL_STATE: LoginActionState = {
  error: null,
  email: "",
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailId = useId();

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";

  const [state, formAction, isPending] = useActionState(
    async (_prevState: LoginActionState, formData: FormData): Promise<LoginActionState> => {
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");

      if (!email || !password) {
        return { error: "Email and password are required.", email };
      }

      try {
        await login({ email, password });
        navigate(from, { replace: true });
        return { error: null, email };
      } catch (error) {
        return { error: getAuthErrorMessage(error), email };
      }
    },
    INITIAL_STATE,
  );

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Sign in to your account to continue."
      submitLabel="Sign in"
      pendingLabel="Signing in..."
      isPending={isPending}
      error={state.error}
      action={formAction}
      footer={
        <>
          New here?{" "}
          <Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/register">
            Create an account
          </Link>
        </>
      }
    >
      <div>
        <label htmlFor={emailId} className="mb-1.5 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id={emailId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={state.email}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <PasswordInput
        label="Password"
        name="password"
        autoComplete="current-password"
        placeholder="Enter your password"
      />
    </AuthForm>
  );
}
