import Link from "next/link";

import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDashboardStats } from "@/lib/dashboard/queries";
import { parsePeriod } from "@/lib/dashboard/period";
import { appCopy } from "@/lib/constants/copy";
import { routes } from "@/lib/constants/routes";
import { PeriodToggle } from "@/components/dashboard/period-toggle";
import { EmptyFeedback } from "@/components/dashboard/empty-feedback";
import { StatCards } from "./overview/stat-cards";
import { CatchProblemsEarly } from "./overview/catch-problems-early";
import { RatingsBreakdown } from "./overview/ratings-breakdown";

type Props = { searchParams: { period?: string } };

export default async function OverviewPage({ searchParams }: Props) {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();
  const period = parsePeriod(searchParams.period);

  const stats = await getDashboardStats(supabase, business.id, period);

  return (
    <div className="space-y-4">
      <PeriodToggle current={period} basePath="/dashboard" />

      {stats.totalResponses === 0 ? (
        <EmptyFeedback
          title={appCopy.dashboard.noData}
          hint={appCopy.dashboard.noDataHint}
          actionLabel={appCopy.dashboard.noDataAction}
        />
      ) : (
        <>
          <StatCards stats={stats} />
          <CatchProblemsEarly
            lowCount={stats.lowRatingCount}
            recentLow={stats.recentLowRatings}
          />
          <RatingsBreakdown distribution={stats.distribution} />
        </>
      )}

      {/* QR nudge — always visible so owners know how to get more data */}
      <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4">
        <p className="text-sm text-indigo-800">{appCopy.dashboard.qrNudge}</p>
        <Link
          href={routes.requests}
          className="mt-2 inline-flex min-h-[44px] items-center text-sm font-medium text-indigo-700 underline-offset-2 hover:underline"
        >
          {appCopy.dashboard.qrNudgeAction} →
        </Link>
      </div>
    </div>
  );
}
