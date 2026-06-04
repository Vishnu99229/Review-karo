import Link from "next/link";

import { cn } from "@/lib/utils";
import { appCopy } from "@/lib/constants/copy";
import type { Period } from "@/lib/dashboard/period";

type Props = { current: Period; basePath: string };

const OPTIONS: { label: string; value: Period }[] = [
  { label: appCopy.dashboard.period.week, value: "week" },
  { label: appCopy.dashboard.period.month, value: "month" },
  { label: appCopy.dashboard.period.all, value: "all" },
];

export function PeriodToggle({ current, basePath }: Props) {
  return (
    <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-sm">
      {OPTIONS.map((opt) => (
        <Link
          key={opt.value}
          href={`${basePath}?period=${opt.value}`}
          className={cn(
            "flex-1 rounded-md px-2 py-2 text-center font-medium transition min-h-[44px] flex items-center justify-center",
            current === opt.value
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:text-slate-800",
          )}
        >
          {opt.label}
        </Link>
      ))}
    </div>
  );
}
