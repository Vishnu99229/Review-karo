import { createSupabaseServerClient } from "@/lib/supabase/server";
import { appCopy } from "@/lib/constants/copy";
import { FeedbackForm } from "./feedback-form";

type FeedbackPageProps = {
  params: { token: string };
};

export default async function FeedbackPage({ params }: FeedbackPageProps) {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc("get_feedback_request_info", {
    p_token: params.token,
  });

  if (error) {
    console.error("get_feedback_request_info RPC error", { error });
    return <InvalidPage />;
  }

  if (!data.valid) {
    return data.expired ? <ExpiredPage /> : <InvalidPage />;
  }

  return (
    <main className="mx-auto min-h-screen max-w-lg px-4 py-10">
      <FeedbackForm
        token={params.token}
        businessName={data.business_name ?? ""}
      />
    </main>
  );
}

function InvalidPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-sm space-y-2 text-center">
        <h1 className="text-xl font-semibold text-slate-900">
          {appCopy.feedback.invalidTitle}
        </h1>
        <p className="text-slate-600">{appCopy.feedback.invalidBody}</p>
      </div>
    </main>
  );
}

function ExpiredPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-sm space-y-2 text-center">
        <h1 className="text-xl font-semibold text-slate-900">
          {appCopy.feedback.expiredTitle}
        </h1>
        <p className="text-slate-600">{appCopy.feedback.expiredBody}</p>
      </div>
    </main>
  );
}
