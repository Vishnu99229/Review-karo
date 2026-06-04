import { AuthForm } from "@/components/auth/AuthForm";
import { appCopy } from "@/lib/constants/copy";
import { routes } from "@/lib/constants/routes";
import { login } from "./actions";

type LoginPageProps = {
  searchParams: {
    error?: string;
    message?: string;
  };
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const error =
    searchParams.message ??
    (searchParams.error ? "We could not log you in. Check your details and try again." : undefined);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <AuthForm
        title={appCopy.auth.loginTitle}
        description={appCopy.auth.loginDescription}
        submitLabel={appCopy.auth.loginSubmit}
        alternateHref={routes.signup}
        alternateLabel={appCopy.auth.signupLink}
        action={login}
        error={error}
      />
    </main>
  );
}
