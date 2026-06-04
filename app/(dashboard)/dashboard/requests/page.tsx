import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getFeedbackRequestsByBusinessId } from "@/lib/feedback/queries";
import { getAppEnv } from "@/lib/env";
import { appCopy } from "@/lib/constants/copy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RequestActions } from "./request-actions";
import { createFeedbackRequest } from "./actions";

type RequestsPageProps = {
  searchParams: { message?: string };
};

export default async function RequestsPage({ searchParams }: RequestsPageProps) {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();
  const requests = await getFeedbackRequestsByBusinessId(supabase, business.id);

  const { NEXT_PUBLIC_APP_URL } = getAppEnv();

  function feedbackUrl(token: string) {
    return `${NEXT_PUBLIC_APP_URL}/f/${token}`;
  }

  function waMessage(token: string, label: string | null) {
    const url = feedbackUrl(token);
    const intro = label ? `${label}: ` : "";
    return `${intro}We'd love your feedback! ${url}`;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{appCopy.pages.requests.title}</CardTitle>
          <CardDescription>{appCopy.pages.requests.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createFeedbackRequest} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {searchParams.message ? (
              <p className="col-span-full rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {searchParams.message}
              </p>
            ) : null}

            <div className="flex-1 space-y-2">
              <Label htmlFor="label">{appCopy.pages.requests.newLabel}</Label>
              <Input
                id="label"
                name="label"
                placeholder={appCopy.pages.requests.newLabelPlaceholder}
                maxLength={80}
              />
            </div>

            <Button type="submit" className="shrink-0">
              {appCopy.pages.requests.createButton}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {requests.length === 0 ? (
          <p className="text-sm text-slate-500">{appCopy.pages.requests.noRequests}</p>
        ) : (
          requests.map((req) => (
            <Card key={req.id}>
              <CardContent className="pt-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">
                      {req.label ?? <span className="text-slate-400">Untitled</span>}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-slate-400">
                      {feedbackUrl(req.token)}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span
                        className={
                          req.status === "active"
                            ? "text-green-600"
                            : "text-slate-400"
                        }
                      >
                        {req.status}
                      </span>
                      <span>·</span>
                      <span>
                        {new Date(req.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <RequestActions
                    token={req.token}
                    feedbackUrl={feedbackUrl(req.token)}
                    waMessage={waMessage(req.token, req.label)}
                  />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
