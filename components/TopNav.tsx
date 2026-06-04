"use client";

import { Menu } from "lucide-react";

import { AppSidebar } from "@/components/AppSidebar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { appCopy } from "@/lib/constants/copy";

type TopNavProps = {
  businessName: string;
};

export function TopNav({ businessName }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background px-4 md:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button className="md:hidden" size="icon" variant="outline">
            <Menu className="h-4 w-4" />
            <span className="sr-only">Open navigation</span>
          </Button>
        </SheetTrigger>
        <SheetContent className="p-0">
          <AppSidebar businessName={businessName} />
        </SheetContent>
      </Sheet>
      <div>
        <p className="text-sm text-muted-foreground">{appCopy.productName}</p>
        <h1 className="text-base font-semibold text-slate-950">{businessName}</h1>
      </div>
    </header>
  );
}
