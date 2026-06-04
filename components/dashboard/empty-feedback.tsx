import Link from "next/link";
import { QrCode } from "lucide-react";

import { routes } from "@/lib/constants/routes";

type Props = {
  title: string;
  hint: string;
  actionLabel: string;
};

export function EmptyFeedback({ title, hint, actionLabel }: Props) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
        <QrCode className="h-7 w-7 text-slate-400" />
      </div>
      <div className="space-y-1">
        <p className="font-semibold text-slate-800">{title}</p>
        <p className="text-sm text-slate-500">{hint}</p>
      </div>
      <Link
        href={routes.requests}
        className="inline-flex min-h-[44px] items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
      >
        {actionLabel}
      </Link>
    </div>
  );
}
