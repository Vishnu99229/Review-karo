import { AppSidebar } from "@/components/AppSidebar";
import { TopNav } from "@/components/TopNav";
import { requireOnboardedBusiness } from "@/lib/auth/guards";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { business } = await requireOnboardedBusiness();

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 md:block">
        <AppSidebar businessName={business.name} />
      </aside>
      <div className="md:pl-64">
        <TopNav businessName={business.name} />
        <main className="p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
