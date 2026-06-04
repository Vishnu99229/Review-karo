import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAllResponsesSorted } from "@/lib/dashboard/queries";
import { appCopy } from "@/lib/constants/copy";
import { EmptyFeedback } from "@/components/dashboard/empty-feedback";
import { FeedbackList } from "./feedback-list";

export default async function FeedbackPage() {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();

  const responses = await getAllResponsesSorted(supabase, business.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          {appCopy.feedbackDash.title}
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {appCopy.feedbackDash.description}
        </p>
      </div>

      {responses.length === 0 ? (
        <EmptyFeedback
          title={appCopy.feedbackDash.noData}
          hint={appCopy.feedbackDash.noDataHint}
          actionLabel={appCopy.feedbackDash.noDataAction}
        />
      ) : (
        <FeedbackList initialResponses={responses} />
      )}
    </div>
  );
}
