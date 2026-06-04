import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { appCopy, industryOptions, reviewPlatformOptions } from "@/lib/constants/copy";

type BusinessOnboardingFormProps = {
  action: (formData: FormData) => Promise<void>;
  message?: string;
};

export function BusinessOnboardingForm({
  action,
  message,
}: BusinessOnboardingFormProps) {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{appCopy.onboarding.title}</CardTitle>
        <CardDescription>{appCopy.onboarding.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4">
          {message ? (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {message}
            </div>
          ) : null}

          <div className="grid gap-2">
            <Label htmlFor="businessName">{appCopy.forms.businessName}</Label>
            <Input id="businessName" name="businessName" autoComplete="organization" required />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="industry">{appCopy.forms.industry}</Label>
            <select
              id="industry"
              name="industry"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            >
              {industryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="city">{appCopy.forms.city}</Label>
            <Input id="city" name="city" autoComplete="address-level2" required />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ownerPhone">{appCopy.forms.ownerPhone}</Label>
            <Input
              id="ownerPhone"
              name="ownerPhone"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+919876543210"
              required
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="primaryReviewPlatform">
              {appCopy.forms.primaryReviewPlatform}
            </Label>
            <select
              id="primaryReviewPlatform"
              name="primaryReviewPlatform"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            >
              {reviewPlatformOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="reviewUrl">{appCopy.forms.reviewUrl}</Label>
            <Input
              id="reviewUrl"
              name="reviewUrl"
              type="url"
              placeholder={appCopy.forms.reviewUrlPlaceholder}
            />
            <p className="text-xs text-muted-foreground">{appCopy.forms.reviewUrlHint}</p>
          </div>

          <Button className="mt-2 w-full sm:w-auto" type="submit">
            {appCopy.onboarding.submit}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
