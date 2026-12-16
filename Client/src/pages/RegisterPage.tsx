import { useActionState, useId } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthForm } from "../components/AuthForm";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../utils/getAuthErrorMessage";

interface RegisterActionState {
  error: string | null;
  name: string;
  email: string;
}

const INITIAL_STATE: RegisterActionState = {
  error: null,
  name: "",
  email: "",
};

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const nameId = useId();
  const emailId = useId();

  const [state, formAction, isPending] = useActionState(
    async (_prevState: RegisterActionState, formData: FormData): Promise<RegisterActionState> => {
      const name = String(formData.get("name") ?? "").trim();
      const email = String(formData.get("email") ?? "").trim();
      const password = String(formData.get("password") ?? "");

      if (name.length < 2) {
        return { error: "Name must be at least 2 characters.", name, email };
      }

      if (password.length < 8) {
        return { error: "Password must be at least 8 characters.", name, email };
      }

      try {
        await register({ name, email, password });
        navigate("/", { replace: true });
        return { error: null, name, email };
      } catch (error) {
        return { error: getAuthErrorMessage(error), name, email };
      }
    },
    INITIAL_STATE,
  );

  return (
    <AuthForm
      title="Create an account"
      subtitle="Sign up to start shopping and track your orders."
      submitLabel="Create account"
      pendingLabel="Creating account..."
      isPending={isPending}
      error={state.error}
      action={formAction}
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">
            Sign in
          </Link>
        </>
      }
    >
      <div>
        <label htmlFor={nameId} className="mb-1.5 block text-sm font-medium text-slate-700">
          Full name
        </label>
        <input
          id={nameId}
          type="text"
          name="name"
          autoComplete="name"
          placeholder="John Doe"
          minLength={2}
          maxLength={100}
          defaultValue={state.name}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />
      </div>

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
        autoComplete="new-password"
        placeholder="At least 8 characters"
        minLength={8}
        hint="Must be 8–72 characters."
      />
    </AuthForm>
  );
}
