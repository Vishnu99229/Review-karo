import Link from "next/link";

import { Separator } from "@/components/ui/separator";
import { appCopy, dashboardNavItems } from "@/lib/constants/copy";

type AppSidebarProps = {
  businessName: string;
};

export function AppSidebar({ businessName }: AppSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-slate-950 text-slate-50">
      <div className="px-6 py-5">
        <div className="text-lg font-semibold">{appCopy.productName}</div>
        <div className="mt-1 truncate text-sm text-slate-300">{businessName}</div>
      </div>
      <Separator className="bg-slate-800" />
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {dashboardNavItems.map((item) => (
          <Link
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-900 hover:text-white"
            href={item.href}
            key={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
