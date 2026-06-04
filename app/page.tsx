import Link from "next/link";

import { Button } from "@/components/ui/button";
import { appCopy } from "@/lib/constants/copy";
import { routes } from "@/lib/constants/routes";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-10">
      <nav className="flex items-center justify-between">
        <span className="text-lg font-semibold text-slate-950">
          {appCopy.productName}
        </span>
        <Button asChild variant="outline">
          <Link href={routes.login}>{appCopy.landing.loginCta}</Link>
        </Button>
      </nav>

      <section className="flex flex-1 flex-col justify-center py-16">
        <div className="max-w-2xl space-y-6">
          <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">
            {appCopy.landing.eyebrow}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
            {appCopy.landing.headline}
          </h1>
          <p className="text-lg leading-8 text-slate-600">{appCopy.tagline}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href={routes.signup}>{appCopy.landing.primaryCta}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={routes.login}>{appCopy.landing.secondaryCta}</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
