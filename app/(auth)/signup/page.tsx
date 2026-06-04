import { AuthForm } from "@/components/auth/AuthForm";
import { appCopy } from "@/lib/constants/copy";
import { routes } from "@/lib/constants/routes";
import { signup } from "./actions";

type SignupPageProps = {
  searchParams: {
    error?: string;
  };
};

export default function SignupPage({ searchParams }: SignupPageProps) {
  const error = searchParams.error
    ? "We could not create your account. Check your details and try again."
    : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <AuthForm
        title={appCopy.auth.signupTitle}
        description={appCopy.auth.signupDescription}
        submitLabel={appCopy.auth.signupSubmit}
        alternateHref={routes.login}
        alternateLabel={appCopy.auth.loginLink}
        action={signup}
        error={error}
      />
    </main>
  );
}
