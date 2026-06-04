import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { appCopy } from "@/lib/constants/copy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveSettings } from "./actions";

type SettingsPageProps = {
  searchParams: { message?: string; saved?: string };
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  const { business } = await requireOnboardedBusiness();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{appCopy.pages.settings.title}</CardTitle>
        <CardDescription>{appCopy.pages.settings.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={saveSettings} className="space-y-4">
          {searchParams.message ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {searchParams.message}
            </p>
          ) : null}

          {searchParams.saved ? (
            <p className="rounded-md border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700">
              {appCopy.pages.settings.savedMessage}
            </p>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="reviewUrl">
              {appCopy.pages.settings.reviewUrlLabel}
            </Label>
            <Input
              id="reviewUrl"
              name="reviewUrl"
              type="url"
              placeholder={appCopy.pages.settings.reviewUrlPlaceholder}
              defaultValue={business.review_url ?? ""}
            />
            <p className="text-xs text-slate-500">
              {appCopy.pages.settings.reviewUrlHint}
            </p>
          </div>

          <Button type="submit">{appCopy.pages.settings.saveButton}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
