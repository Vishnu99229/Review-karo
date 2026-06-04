import { BusinessOnboardingForm } from "@/components/onboarding/BusinessOnboardingForm";
import { redirectOnboardedUsers } from "@/lib/auth/guards";
import { saveOnboarding } from "./actions";

type OnboardingPageProps = {
  searchParams: {
    message?: string;
  };
};

export default async function OnboardingPage({ searchParams }: OnboardingPageProps) {
  await redirectOnboardedUsers();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <BusinessOnboardingForm action={saveOnboarding} message={searchParams.message} />
    </main>
  );
}
